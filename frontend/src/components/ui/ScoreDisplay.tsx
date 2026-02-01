import { CheckCircle2, Copy } from "lucide-react";
import { useEffect, useRef } from "react";
import { useCurrentAnalysisStore } from "../../store/currentAnalysisStore";
import { useHeightStore } from "../../store/heightStore";
import { notification } from "../../store/notificationStore";
import { copyToClipboard } from "../../utils/clipboard.utils";
import { getScoreColor, getScoreIcon, getScoreLabel } from "../../utils/score-ui.utils";
import { useTextInput } from "../forms/AnalyzerForm";

export const ScoreDisplay: React.FC = () => {
  const analysis = useCurrentAnalysisStore("analysis");
  const terminalHeight = useHeightStore("terminalHeight");
  const values = useTextInput.useValues();
  const textZoneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (textZoneRef.current && !analysis) {
      textZoneRef.current.scrollTop = textZoneRef.current.scrollHeight;
    }
  }, [values.text, analysis]);

  return (
    <>
      <div className="result-header">
        <h2>
          <CheckCircle2 size={20} />
          Résultat
        </h2>
        <button
          className="btn-icon-copy"
          onClick={() => copyToClipboard(analysis?.text || String(values.text || ""))}
          title="Copier le texte"
        >
          <Copy size={16} />
        </button>
      </div>

      <div
        className="result-text-zone"
        style={{ height: `${terminalHeight}px` }}
        ref={textZoneRef}
        onClick={() => !analysis && notification.info("Non non, Saisissez plutôt à gauche, Merci!!!")}
      >
        {analysis?.parsedText ? (
          analysis.parsedText.map((segment, index) =>
            segment.isForbidden ? (
              <span key={index} className="forbidden-word">
                {segment.text}
              </span>
            ) : (
              <span key={index}>{segment.text}</span>
            ),
          )
        ) : (
          analysis?.text ?? values.text
        )}
        {!analysis && <span className="typing-cursor"></span>}
      </div>

      <div className="result-footer">
        <div
          className="result-footer-left"
          style={{ color: analysis ? getScoreColor(analysis.score) : "var(--text-muted)" }}
        >
          {analysis && getScoreIcon(analysis.score, 24)}
          <span className="result-footer-score">
            Score: {analysis ? `${analysis.score}/100` : "Sera prêt après votre soumission"}
          </span>
        </div>
        <div
          className="result-footer-badge"
          style={{
            backgroundColor: analysis ? `${getScoreColor(analysis.score)}15` : "transparent",
            color: analysis ? getScoreColor(analysis.score) : "var(--text-muted)",
            border: analysis ? `1px solid ${getScoreColor(analysis.score)}30` : "1px solid var(--border)",
          }}
        >
          {analysis ? getScoreLabel(analysis.score) : "-"}
        </div>
      </div>
    </>
  );
};
