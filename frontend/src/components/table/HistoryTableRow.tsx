import { Clock, Copy, Edit2, Info, Trash2 } from "lucide-react";
import { memo, useCallback, useState } from "react";
import { analysisApi } from "../../services/api.analysis";
import { modal } from "../../store/modalStore";
import { getScoreBadgeClass, getScoreIcon, getScoreLabel } from "../../utils/score-ui.utils";
import { formatDate } from "../../utils/score.utils";
import { copyToClipboard } from "../../utils/clipboard.utils";
import { AnalysisDetailModal } from "../modals/AnalysisDetailModal";
import { DeleteAnalysisConfirm } from "../modals/DeleteAnalysisConfirm";
import { EditAnalysisModal } from "../modals/EditAnalysisModal";

/**
 * HistoryTableRow Component
 *
 * Self-contained table row for displaying analysis history.
 * Handles its own delete operations and state management.
 * Optimized with memo to prevent unnecessary re-renders.
 */
function HistoryTableRowComponent({ analysis }: TC_HistoryTableRowProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleShowDetails = useCallback(() => {
    modal.setContent(<AnalysisDetailModal analysis={analysis} />).open();
  }, [analysis]);

  const handleEdit = useCallback(() => {
    modal.setContent(<EditAnalysisModal analysis={analysis} />).open(true);
  }, [analysis]);

  const handleDelete = useCallback(() => {
    const handleConfirm = async () => {
      modal.close();
      setIsDeleting(true);
      try {
        await analysisApi.deleteAnalysis(analysis.id);
      } catch (err) {
        console.error("Error deleting analysis:", err);
      } finally {
        setIsDeleting(false);
      }
    };

    modal.setContent(<DeleteAnalysisConfirm text={analysis.text} onConfirm={handleConfirm} />).open();
  }, [analysis.id, analysis.text]);

  return (
    <tr>
      <td className="date-cell" data-label="Date">
        <Clock size={16} />
        {formatDate(analysis.createdAt)}
      </td>
      <td className="text-cell" data-label="Texte">
        <span className="text-truncated" title={analysis.text}>
          {analysis.text}
        </span>
      </td>
      <td className="score-cell" data-label="Score">
        <div className={`score-badge ${getScoreBadgeClass(analysis.score)}`}>
          {getScoreIcon(analysis.score)}
          <span>{analysis.score}/100</span>
        </div>
      </td>
      <td className="eval-cell" data-label="Évaluation">
        <span className={`eval-label eval-${getScoreBadgeClass(analysis.score).split("-").pop()}`}>
          {getScoreLabel(analysis.score)}
        </span>
      </td>
      <td className="action-cell" data-label="Actions">
        <div className="action-button-group">
          <button
            className="btn-icon-info"
            onClick={handleShowDetails}
            title="Voir les détails"
            aria-label="Voir les détails de l'analyse"
          >
            <Info size={16} />
          </button>
          <button
            className="btn-icon-copy"
            onClick={() => copyToClipboard(analysis.text)}
            title="Copier le texte"
            aria-label="Copier le texte"
          >
            <Copy size={16} />
          </button>
          <button
            className="btn-icon-edit"
            onClick={handleEdit}
            disabled={isDeleting}
            title="Modifier"
            aria-label="Modifier cette analyse"
          >
            <Edit2 size={16} />
          </button>
          <button
            className="btn-icon-delete"
            onClick={handleDelete}
            disabled={isDeleting}
            title="Supprimer"
            aria-label="Supprimer cette analyse"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}

export const HistoryTableRow = memo(HistoryTableRowComponent);
