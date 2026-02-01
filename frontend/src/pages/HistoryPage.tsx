import { Clock, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { DeleteAllAnalysesConfirm } from "../components/modals/DeleteAllAnalysesConfirm";
import { HistoryTableHeader } from "../components/table/HistoryTableHeader";
import { HistoryTableRow } from "../components/table/HistoryTableRow";
import { Dropdown } from "../components/ui/Dropdown";
import { Pagination } from "../components/ui/Pagination";
import { ITEMS_PER_PAGE_OPTIONS } from "../constants";
import { analysisApi } from "../services/api.analysis";
import { dataStore, useDataStore } from "../store/dataStore";
import { modal } from "../store/modalStore";

export function HistoryPage() {
  const data = useDataStore("historyPage");
  const { data: analyses, currentPage, totalPages, total } = data;

  const avgScore = useDataStore("stats.avgScore");
  const isLoading = useDataStore("isLoadingHistory");
  const itemsPerPage = useDataStore("itemsPerPage");

  const [error, setError] = useState<string | null>(null);
  const [isDeletingAll, setIsDeletingAll] = useState(false);

  const handlePageChange = useCallback(
    async (page: number) => {
      setError(null);
      try {
        await analysisApi.getHistory({ page, limit: itemsPerPage });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors du chargement");
      }
    },
    [itemsPerPage],
  );

  const handleDeleteAllClick = useCallback(() => {
    const handleConfirm = async () => {
      modal.close();
      setIsDeletingAll(true);
      try {
        await analysisApi.deleteAllAnalyses();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Erreur lors de la suppression");
      } finally {
        setIsDeletingAll(false);
      }
    };

    modal.setContent(<DeleteAllAnalysesConfirm onConfirm={handleConfirm} />).open();
  }, []);

  const handleItemsPerPageChange = useCallback(async (value: number) => {
    dataStore.setItemsPerPage(value);
    setError(null);
    try {
      await analysisApi.getHistory({ page: 1, limit: value });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du chargement");
    }
  }, []);

  return (
    <div className="history-page">
      <div className="page-header">
        <div>
          <h1>
            <Clock size={32} />
            Historique {total > 0 && `(${total})`}
          </h1>
          <p>
            {total > 0
              ? `En moyenne, le score est de ${avgScore}/100`
              : "Consultez toutes les analyses de texte effectuées"}
          </p>
        </div>
        {analyses.length > 0 && (
          <button className="btn-danger" onClick={handleDeleteAllClick} disabled={isDeletingAll}>
            <Trash2 size={18} />
            {isDeletingAll ? "Suppression..." : "Tout supprimer"}
          </button>
        )}
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="table-card">
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner-large" />
            <p>Chargement...</p>
          </div>
        ) : analyses.length === 0 ? (
          <div className="empty-state">
            <Clock size={64} className="empty-icon" />
            <h3>Aucune analyse</h3>
            <p>Commencez par analyser un texte depuis la page d'accueil</p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="data-table">
                <HistoryTableHeader />
                <tbody>
                  {analyses.map((analysis: TC_Analysis) => (
                    <HistoryTableRow key={analysis.id} analysis={analysis} />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              <Dropdown
                label="Éléments par page:"
                value={itemsPerPage}
                options={ITEMS_PER_PAGE_OPTIONS}
                onChange={handleItemsPerPageChange}
              />

              {totalPages > 1 && (
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
