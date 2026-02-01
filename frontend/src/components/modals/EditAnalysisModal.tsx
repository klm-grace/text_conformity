import { Edit2 } from "lucide-react";
import { useState } from "react";
import { MAX_TEXT_LENGTH } from "../../constants";
import { analysisApi } from "../../services/api.analysis";
import { dataStore } from "../../store/dataStore";
import { modal } from "../../store/modalStore";
import { notification } from "../../store/notificationStore";

export function EditAnalysisModal({ analysis }: TC_EditAnalysisModalProps) {
  const [text, setText] = useState(analysis.text);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!text.trim()) {
      notification.error("Le texte ne peut pas être vide");
      return;
    }

    setIsSubmitting(true);

    try {
      await analysisApi.updateAnalysis(analysis.id, text);
      dataStore.refreshHistory();
      notification.success("Analyse mise à jour avec succès");
      modal.close();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erreur lors de la mise à jour";
      notification.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    modal.close();
  };

  return (
    <div className="modal-content">
      <div className="modal-header">
        <div className="modal-title">
          <Edit2 size={24} />
          <h2>Modifier l'analyse</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          <div className="form-group">
            <label htmlFor="edit-text">Texte à analyser</label>
            <textarea
              id="edit-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_TEXT_LENGTH}
              rows={8}
              placeholder="Entrez le texte à analyser..."
              disabled={isSubmitting}
              autoFocus
            />
            <div className="char-count">
              {text.length} / {MAX_TEXT_LENGTH} caractères
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={handleCancel} disabled={isSubmitting}>
            Annuler
          </button>
          <button type="submit" className="btn-primary" disabled={isSubmitting || !text.trim()}>
            {isSubmitting ? "Mise à jour..." : "Mettre à jour"}
          </button>
        </div>
      </form>
    </div>
  );
}
