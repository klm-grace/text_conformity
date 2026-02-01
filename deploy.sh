#!/bin/bash

set -e

echo "========================================"
echo "Déploiement Production"
echo "========================================"
echo ""

# Création dossier PostgreSQL
echo "📁 Vérification dossier PostgreSQL..."
if [ ! -d "./postgres_data" ]; then
  mkdir -p ./postgres_data
  echo "✅ Dossier postgres_data créé"
else
  echo "✅ Dossier postgres_data existe"
fi
echo ""

# Vérification .env.production
echo "📝 Vérification .env.production..."
MISSING_ENV=""

[ -f "./postgres/.env.production" ] || MISSING_ENV="$MISSING_ENV\n  - postgres/.env.production → Créez basé sur postgres/.env.example"
[ -f "./logger/.env.production" ] || MISSING_ENV="$MISSING_ENV\n  - logger/.env.production → Créez basé sur logger/.env.example"
[ -f "./analysis-service/.env.production" ] || MISSING_ENV="$MISSING_ENV\n  - analysis-service/.env.production → Créez basé sur analysis-service/.env.example"
[ -f "./backend/.env.production" ] || MISSING_ENV="$MISSING_ENV\n  - backend/.env.production → Créez basé sur backend/.env.example"
[ -f "./frontend/.env.production" ] || MISSING_ENV="$MISSING_ENV\n  - frontend/.env.production → Créez basé sur frontend/.env.example"

if [ -n "$MISSING_ENV" ]; then
  echo ""
  echo "❌ Fichiers .env.production manquants:"
  echo -e "$MISSING_ENV"
  echo ""
  echo "Veuillez créer ces fichiers avant de continuer."
  echo "Utilisez les fichiers .env.example comme modèle."
  echo ""
  exit 1
fi

echo "✅ Fichiers .env.production OK"
echo ""

# Copie des fichiers .env pour Docker
echo "📄 Copie des fichiers .env pour Docker..."
cp ./postgres/.env.production ./postgres/.env
cp ./logger/.env.production ./logger/.env
echo "✅ Fichiers .env copiés"
echo ""

# Vérification et libération des ports
echo "🔓 Vérification des ports..."

# Vérifier si on a un outil de détection de ports
HAS_PORT_TOOL=false
if command -v lsof &> /dev/null || command -v fuser &> /dev/null || command -v netstat &> /dev/null; then
  HAS_PORT_TOOL=true
fi

if [ "$HAS_PORT_TOOL" = false ]; then
  echo "⚠️  Aucun outil de vérification de ports disponible (lsof, fuser, netstat)"
  echo "   Vérification des ports ignorée. Docker Compose gérera les conflits."
  echo ""
else
  PORTS_TO_CHECK="5000 5001 5002 5003 5432"
  BUSY_PORTS=""

  # Fonction pour trouver PID sur un port (compatible multi-systèmes)
  find_port_pid() {
    local port=$1
    local pid=""

    if command -v lsof &> /dev/null; then
      pid=$(lsof -ti:$port 2>/dev/null || true)
    elif command -v fuser &> /dev/null; then
      pid=$(fuser $port/tcp 2>/dev/null | awk '{print $1}' || true)
    elif command -v netstat &> /dev/null; then
      pid=$(netstat -tlnp 2>/dev/null | grep ":$port " | awk '{print $7}' | cut -d'/' -f1 || true)
    fi

    echo "$pid"
  }

  # Vérifier quels ports sont occupés
  for port in $PORTS_TO_CHECK; do
    pid=$(find_port_pid $port)
    if [ -n "$pid" ]; then
      BUSY_PORTS="$BUSY_PORTS $port"
      echo "  ⚠️  Port $port occupé (PID: $pid)"
    fi
  done

  # Libérer les ports occupés
  if [ -n "$BUSY_PORTS" ]; then
    echo ""
    echo "🔧 Tentative de libération des ports..."
    FAILED_PORTS=""

    for port in $BUSY_PORTS; do
      pid=$(find_port_pid $port)
      if [ -n "$pid" ]; then
        if kill -9 $pid 2>/dev/null; then
          echo "  ✅ Port $port libéré (PID: $pid)"
        else
          FAILED_PORTS="$FAILED_PORTS $port"
          echo "  ❌ Échec de libération du port $port (PID: $pid)"
        fi
      fi
    done

    # Si des ports n'ont pas pu être libérés, arrêter
    if [ -n "$FAILED_PORTS" ]; then
      echo ""
      echo "❌ Impossible de libérer les ports:$FAILED_PORTS"
      echo ""
      echo "Veuillez libérer manuellement ces ports avant de continuer:"
      for port in $FAILED_PORTS; do
        pid=$(find_port_pid $port)
        echo "  sudo kill -9 $pid  # Port $port"
      done
      echo ""
      exit 1
    fi
  else
    echo "✅ Tous les ports sont libres"
  fi
  echo ""
fi

# Nettoyage
echo "🧹 Nettoyage..."
docker compose down -v 2>/dev/null || true

# Build
echo "🔧 Build conteneurs..."
docker compose build --no-cache
echo ""

# Démarrage
echo "🚀 Démarrage des services..."
docker compose up -d
echo ""

echo "⏳ Attente des services (max 60s)..."

# Attendre que tous les services soient healthy
wait_for_health() {
    local max_wait=60
    local elapsed=0

    while [ $elapsed -lt $max_wait ]; do
        local all_healthy=true
        for container in tc_logger tc_postgres tc_analysis_service tc_backend tc_frontend; do
            STATUS=$(docker inspect --format='{{.State.Health.Status}}' "$container" 2>/dev/null)
            if [ "$STATUS" != "healthy" ]; then
                all_healthy=false
                break
            fi
        done

        if [ "$all_healthy" = true ]; then
            echo "✅ Services OK!"
            return 0
        fi

        sleep 2
        elapsed=$((elapsed + 2))
    done

    echo "⚠️  Timeout - certains services ne sont pas encore prêts"
    return 1
}

wait_for_health

# Vérification santé finale
echo ""
echo "🏥 Statut Services:"

check_health() {
    STATUS=$(docker inspect --format='{{.State.Health.Status}}' "$2" 2>/dev/null)
    [ "$STATUS" = "healthy" ] && echo "  ✅ $1" || echo "  ⏳ $1 (en cours)"
}

check_health "Logger       " "tc_logger"
check_health "Analyse      " "tc_analysis_service"
check_health "Backend      " "tc_backend"
check_health "Frontend     " "tc_frontend"
check_health "PostgreSQL   " "tc_postgres"

echo ""
echo "========================================"
echo "✅ Déploiement Terminé !"
echo "========================================"
echo ""
echo "🌐 Services :"
echo "   Frontend:   http://localhost:5000"
echo "   Backend:    http://localhost:5001"
echo "   Analyse:    http://localhost:5002"
echo "   Logger:     http://localhost:5003"
echo "   PostgreSQL: localhost:5432"
echo "   Données DB: ./postgres_data/"
echo "   Utiliser un finder (explorateur de fichier pour y acceder)"
echo ""
TODAY=$(date +%Y-%m-%d)
echo "📋 Logs : logs/log-${TODAY}.txt"
echo "   Avec vscode : code logs/log-${TODAY}.txt"
echo "   En Temp reel: tail -f logs/log-${TODAY}.txt"
echo "   Filtrer:"
echo "     Backend:  grep '\[backend-api\]' logs/log-${TODAY}.txt"
echo "     Analyse:  grep '\[analysis-service\]' logs/log-${TODAY}.txt"
echo "     Logger:   grep '\[logger\]' logs/log-${TODAY}.txt"
echo ""
echo "📊 Commandes :"
echo "   Logs:      docker compose logs -f [service]"
echo "   Arrêt:     docker compose down"
echo "   Restart:   docker compose restart [service]"
echo "   Tests:     docker exec [service] npm test"
echo "   Accès DB:  docker exec tc_postgres psql -U postgres -d text_conformity"
echo ""
echo "💡 Pour la production : ELK stack (si vous m'embauchez, je m'en occupe! 😄)"
echo "💻 Dev local : ./setup.sh"
echo ""
