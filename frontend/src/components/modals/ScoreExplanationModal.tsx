import { Calculator, Minus, Plus } from "lucide-react";
import { useSettingsStore } from "../../store/settingsStore";

export function ScoreExplanationModal() {
  const settings = useSettingsStore();

  return (
    <>
      <h2 className="modal-title">
        <Calculator size={24} />
        Comment sont calculés les scores ?
      </h2>

      <div className="score-explanation-body">
        <div className="score-rule">
          <h3 className="score-rule-title">
            <Plus size={18} className="icon-success" />
            Score de base
          </h3>
          <p className="score-rule-text">
            Chaque texte commence avec un <strong>score de base de {settings.baseScore} points</strong>.
          </p>
        </div>

        <div className="score-rule">
          <h3 className="score-rule-title">
            <Plus size={18} className="icon-success" />
            Bonus de longueur
          </h3>
          <p className="score-rule-text">
            Si votre texte contient plus de <strong>{settings.lengthThreshold} caractères</strong>, vous gagnez un{" "}
            <strong className="text-success">bonus de +{settings.lengthBonus} points</strong>.
          </p>
        </div>

        <div className="score-rule">
          <h3 className="score-rule-title">
            <Minus size={18} className="icon-error" />
            Mots interdits
          </h3>
          <p className="score-rule-text">
            Chaque mot interdit détecté entraîne une{" "}
            <strong className="text-error">pénalité de -{settings.forbiddenWordPenalty} points</strong>.
          </p>
          <p className="score-rule-text forbidden-words-list">
            Mots interdits :{" "}
            {settings.forbiddenWords.map((word, index) => (
              <span key={word}>
                <em>{word}</em>
                {index < settings.forbiddenWords.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>
          <p className="score-rule-note">
            <strong>Note :</strong> Toute variation ou obfuscation d'un mot interdit déclenche la pénalité.
          </p>
          <p className="score-rule-example">
            Exemples : "faux" détecte aussi "ilestfaux", "fauxdocument", "FAUX", etc.
          </p>
          <p className="score-rule-hint">N'essayez pas de jouer au plus malin, on vous aura 😏</p>
        </div>

        <div className="score-formula">
          <p className="score-formula-main">
            <strong>Score final</strong> = Score de base ({settings.baseScore}) + Bonus longueur (0 ou{" "}
            {settings.lengthBonus}) - Pénalités ({settings.forbiddenWordPenalty} par mot interdit)
          </p>
          <p className="score-formula-note">
            Le score est toujours compris entre {settings.minScore} et {settings.maxScore}
          </p>
        </div>

        <p className="score-closing">Voilà vous savez tout. Voyons combien vous obtiendrez !!!</p>
      </div>
    </>
  );
}
