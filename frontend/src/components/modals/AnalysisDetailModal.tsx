import { Calendar, Copy, FileText } from "lucide-react";
import { getScoreColor, getScoreIcon, getScoreLabel } from "../../utils/score-ui.utils";
import { copyToClipboard } from "../../utils/clipboard.utils";

export function AnalysisDetailModal({ analysis }: TC_AnalysisDetailModalProps) {
  return (
    <div className="analysis-detail-modal">
      <h2 className="analysis-detail-title">
        <FileText size={24} />
        Détails de l'analyse
      </h2>

      <div className="modal-date-text">
        <Calendar size={14} />
        {new Date(analysis.createdAt).toLocaleString("fr-FR", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </div>

      <div className="modal-header-info">
        <div className="modal-header-left" style={{ color: getScoreColor(analysis.score) }}>
          {getScoreIcon(analysis.score, 24)}
          <span className="modal-header-score">
            Score: {analysis.score}/100
          </span>
        </div>
        <div
          className="modal-header-badge"
          style={{
            backgroundColor: `${getScoreColor(analysis.score)}15`,
            color: getScoreColor(analysis.score),
            border: `1px solid ${getScoreColor(analysis.score)}30`,
          }}
        >
          {getScoreLabel(analysis.score)}
        </div>
      </div>

      <div className="modal-text-section">
        <div className="modal-text-header-row">
          <div className="modal-text-header">Texte</div>
          <button className="btn-icon-copy" onClick={() => copyToClipboard(analysis.text)} title="Copier le texte">
            <Copy size={14} />
          </button>
        </div>
        <div className="modal-text-content">{analysis.text}</div>
      </div>
    </div>
  );
}
