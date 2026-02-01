#!/bin/bash

set -e

echo "========================================"
echo "Configuration Développement Local"
echo "========================================"
echo ""

# Vérification prérequis
echo "📋 Vérification..."
command -v node &> /dev/null || { echo "❌ Node.js 18+ requis"; exit 1; }
command -v npm &> /dev/null || { echo "❌ npm requis"; exit 1; }
command -v docker &> /dev/null || { echo "❌ Docker requis"; exit 1; }
command -v docker compose &> /dev/null || { echo "❌ Docker Compose requis"; exit 1; }
echo "✅ Prérequis OK"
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

# Vérification fichiers .env.development
echo "📝 Vérification .env.development..."
MISSING_ENV=""

[ -f "./postgres/.env.development" ] || MISSING_ENV="$MISSING_ENV\n  - postgres/.env.development → Créez basé sur postgres/.env.example"
[ -f "./logger/.env.development" ] || MISSING_ENV="$MISSING_ENV\n  - logger/.env.development → Créez basé sur logger/.env.example"
[ -f "./analysis-service/.env.development" ] || MISSING_ENV="$MISSING_ENV\n  - analysis-service/.env.development → Créez basé sur analysis-service/.env.example"
[ -f "./backend/.env.development" ] || MISSING_ENV="$MISSING_ENV\n  - backend/.env.development → Créez basé sur backend/.env.example"
[ -f "./frontend/.env.development" ] || MISSING_ENV="$MISSING_ENV\n  - frontend/.env.development → Créez basé sur frontend/.env.example"

if [ -n "$MISSING_ENV" ]; then
  echo ""
  echo "❌ Fichiers .env.development manquants:"
  echo -e "$MISSING_ENV"
  echo ""
  echo "Veuillez créer ces fichiers avant de continuer."
  echo "Utilisez les fichiers .env.example comme modèle."
  echo ""
  exit 1
fi

echo "✅ Fichiers .env.development OK"
echo ""

# Copie des fichiers .env pour Docker
echo "📄 Copie des fichiers .env pour Docker..."
cp ./postgres/.env.development ./postgres/.env
cp ./logger/.env.development ./logger/.env
echo "✅ Fichiers .env copiés"
echo ""

# Vérification et libération des ports Docker
echo "🔓 Vérification des ports Docker..."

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
  PORTS_TO_CHECK="5003 5432"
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

# Installation dépendances
echo "📦 Installation dépendances..."
for dir in logger analysis-service backend frontend cypress; do
    echo "  → $dir..."
    (cd $dir && npm install > /dev/null 2>&1)
done
echo "✅ Dépendances installées"
echo ""

# Nettoyage et démarrage
echo "🧹 Nettoyage..."
docker compose down -v 2>/dev/null || true

echo "🔧 Reconstruction des images Docker..."
docker compose build --no-cache logger
echo ""

echo "🚀 Démarrage des services..."
docker compose up -d postgres logger
sleep 5

# Vérification santé
docker exec tc_postgres pg_isready -U postgres > /dev/null 2>&1 && echo "✅ PostgreSQL prêt" || { echo "❌ PostgreSQL échec"; exit 1; }
LOGGER_STATUS=$(docker inspect --format='{{.State.Health.Status}}' tc_logger 2>/dev/null)
[ "$LOGGER_STATUS" = "healthy" ] && echo "✅ Logger prêt" || echo "⏳ Démarrage du logger..."
echo ""

echo "========================================"
echo "✅ Configuration Terminée !"
echo "========================================"
echo ""
echo "📊 Services Docker :"
echo "   PostgreSQL: localhost:5432"
echo "   Logger:     http://localhost:5003"
echo "   Données DB: ./postgres_data/"
echo "   Utiliser un finder (explorateur de fichier pour y acceder)"
echo ""
echo "🚀 Démarrer le développement :"
echo "   Terminal 1: cd analysis-service && npm run dev"
echo "   Terminal 2: cd backend && npm run dev"
echo "   Terminal 3: cd frontend && npm run dev"
echo ""
echo "   Puis ouvrir: http://localhost:5000"
echo ""
TODAY=$(date +%Y-%m-%d)
echo "📋 Logs : logs/log-${TODAY}.txt"
echo "   Avec vscode : code logs/log-${TODAY}.txt"
echo "   En Temp reel: tail -f logs/log-${TODAY}.txt"
echo "   Filtrer:    grep '\[backend-api\]' logs/log-${TODAY}.txt"
echo ""
echo "📝 Commandes utiles :"
echo "   Tests:     npm test (dans chaque service)"
echo "   Arrêt:     docker compose down"
echo "   Logs:      docker compose logs -f postgres logger"
echo "   Accès DB:  docker exec tc_postgres psql -U postgres -d text_conformity"
echo ""
echo "💡 Pour la production : ELK stack (si vous m'embauchez, je m'en occupe! 😄)"
echo "🐳 Déploiement prod : ./deploy.sh"
echo ""
