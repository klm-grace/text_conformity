import { ArrowRight, Clock, Copy, Edit2, HelpCircle, Info, RefreshCw, TrendingUp } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AnalyzerForm } from "../components/forms/AnalyzerForm";
import { AnalysisDetailModal } from "../components/modals/AnalysisDetailModal";
import { EditAnalysisModal } from "../components/modals/EditAnalysisModal";
import { ScoreExplanationModal } from "../components/modals/ScoreExplanationModal";
import { ScoreDisplay } from "../components/ui/ScoreDisplay";
import { analysisApi } from "../services/api.analysis";
import { useCurrentAnalysisStore } from "../store/currentAnalysisStore";
import { useDataStore } from "../store/dataStore";
import { modal } from "../store/modalStore";
import { notification } from "../store/notificationStore";
import { useThemeStore } from "../store/themeStore";
import { copyToClipboard } from "../utils/clipboard.utils";
import { debounce } from "../utils/debounce.utils";
import { getScoreColor, getScoreIcon, getScoreLabel } from "../utils/score-ui.utils";
import { formatDateShort } from "../utils/score.utils";

export function HomePage() {
  const navigate = useNavigate();
  const currentAnalysis = useCurrentAnalysisStore("analysis");
  const stats = useDataStore("stats");
  const recentHistory = useDataStore("recentHistory");
  const isRefreshing = useDataStore("isLoadingStats");
  const resolvedTheme = useThemeStore((store) => store.resolvedTheme);
  const eventSourceRef = useRef<EventSource | null>(null);

  const isDark = resolvedTheme === "dark";

  useEffect(() => {
    // Connect to SSE for stats updates only
    eventSourceRef.current = analysisApi.connectToStatsStream();

    // Close SSE when leaving page
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    try {
      await analysisApi.getStats();
      notification.success("Statistiques mises à jour");
    } catch (err) {
      console.error("Error refreshing stats:", err);
      notification.error("Erreur lors de la mise à jour");
    }
  }, []);

  const handleRefreshDebounced = useMemo(() => debounce(handleRefresh, 2000), []);

  const handleShowDetails = useCallback((analysis: TC_Analysis) => {
    modal.setContent(<AnalysisDetailModal analysis={analysis} />).open();
  }, []);

  const handleEdit = useCallback((analysis: TC_Analysis, e: React.MouseEvent) => {
    e.stopPropagation();
    modal.setContent(<EditAnalysisModal analysis={analysis} />).open(true);
  }, []);

  const handleShowScoreExplanation = useCallback(() => {
    modal.setContent(<ScoreExplanationModal />).open();
  }, []);

  return (
    <div className="notebook-container">
      {/* Chart Card */}
      <div className="chart-card">
        <div className="card-header">
          <h2>
            <TrendingUp size={18} />
            Tendance des scores journaliers
          </h2>
          <div className="header-stats">
            <span className="header-stat">Total: {stats.total}</span>
            <span className="header-stat">Average: {stats.avgScore}/100</span>
            <button className="btn-icon" onClick={handleRefreshDebounced} disabled={isRefreshing} title="Actualiser">
              <RefreshCw size={16} className={isRefreshing ? "spinning" : ""} />
            </button>
          </div>
        </div>

        <div className="card-body">
          <ResponsiveContainer width="100%" height={100}>
            <LineChart data={stats.chartData.length > 0 ? stats.chartData : [{ date: "", avgScore: 0 }]}>
              <XAxis dataKey="date" hide={true} />
              <YAxis
                domain={[0, 100]}
                fontSize={10}
                tickLine={false}
                axisLine={false}
                stroke={isDark ? "#cbd5e1" : "#94a3b8"}
                width={30}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? "#0f172a" : "#fff",
                  border: isDark ? "1px solid #1e293b" : "1px solid #e2e8f0",
                  borderRadius: "6px",
                  fontSize: "11px",
                  padding: "4px 8px",
                  color: isDark ? "#f8fafc" : "#1e293b",
                }}
                formatter={(value) => [`${value}/100`, "Score moyen"]}
                labelFormatter={(label) => `Date: ${label}`}
              />
              <Line
                type="monotone"
                dataKey="avgScore"
                stroke={isDark ? "#60a5fa" : "#3b82f6"}
                strokeWidth={2}
                dot={{ fill: isDark ? "#60a5fa" : "#3b82f6", r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Score Explanation Link */}
      <div className="score-explanation-container">
        <button className="score-explanation-link" onClick={handleShowScoreExplanation}>
          <HelpCircle size={16} />
          Découvrez comment les scores sont calculés
        </button>
      </div>

      {/* Main area - Input & Result */}
      <div className="main-row">
        {/* Left - Input */}
        <div className="input-card">
          <AnalyzerForm />
        </div>

        {/* Right - Current Result */}
        <div
          className={`result-card ${currentAnalysis ? "result-card-active" : ""}`}
          style={{
            boxShadow: currentAnalysis
              ? `0 0 0 3px ${getScoreColor(currentAnalysis.score)}20, 0 0 20px ${getScoreColor(currentAnalysis.score)}30`
              : undefined,
          }}
        >
          <ScoreDisplay />
        </div>
      </div>

      {/* Recent History */}
      {recentHistory.length > 0 && (
        <div className="history-section">
          <div className="section-header">
            <h2>
              <Clock size={20} />
              Analyses récentes
            </h2>
            <button className="link-btn" onClick={() => navigate("/history")}>
              Voir tout
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="history-grid">
            {recentHistory.map((item: TC_Analysis) => (
              <div key={item.createdAt} className="history-card">
                <div className="history-card-header">
                  <div className="history-card-date-icon">
                    <Clock size={14} />
                    {formatDateShort(item.createdAt)}
                  </div>
                  <div className="history-card-score" style={{ color: getScoreColor(item.score) }}>
                    {item.score}/100
                  </div>
                </div>
                <div className="history-card-text" onClick={() => handleShowDetails(item)}>
                  {item.text}
                </div>
                <div className="history-card-footer">
                  <div
                    className="history-card-badge"
                    style={{
                      backgroundColor: `${getScoreColor(item.score)}15`,
                      color: getScoreColor(item.score),
                    }}
                  >
                    {getScoreIcon(item.score, 16)}
                    {getScoreLabel(item.score)}
                  </div>
                  <div className="history-card-actions">
                    <button
                      className="btn-icon-info-small"
                      onClick={() => handleShowDetails(item)}
                      title="Voir les détails"
                    >
                      <Info size={14} />
                    </button>
                    <button
                      className="btn-icon-copy-small"
                      onClick={() => copyToClipboard(item.text)}
                      title="Copier le texte"
                    >
                      <Copy size={14} />
                    </button>
                    <button className="btn-icon-edit-small" onClick={(e) => handleEdit(item, e)} title="Modifier">
                      <Edit2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
