import { max, required, trackInputs } from "aio-inputs";
import { Activity, AlertCircle, FileText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MAX_TEXT_LENGTH } from "../../constants";
import { analysisApi } from "../../services/api.analysis";
import { currentAnalysisStore } from "../../store/currentAnalysisStore";
import { dataStore } from "../../store/dataStore";
import { heightStore } from "../../store/heightStore";
import { notification } from "../../store/notificationStore";

export const useTextInput = trackInputs({
  text: {
    name: "text",
    placeholder: "Entrez votre texte ici...",
    rows: 8,
    maxLength: MAX_TEXT_LENGTH,
    validation: {
      required: required("Nous avons besoin de texte, SVP!"),
      max: max(
        MAX_TEXT_LENGTH,
        `Continuez à écrire librement, Mais nous aurons besoin de ${MAX_TEXT_LENGTH} caractères max à la fin. Merci!`,
      ),
    },
  },
});

export const AnalyzerForm: React.FC = () => {
  const [{ text }, form] = useTextInput();
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const height = entry.target.clientHeight;
        heightStore.adjustHeight(height);
      }
    });

    resizeObserver.observe(textarea);

    // Set initial height
    heightStore.adjustHeight(textarea.clientHeight);

    return () => {
      resizeObserver.disconnect();
    };
  }, [textareaRef]);

  const handleSubmit = async () => {
    if (!text.valid || isLoading) {
      return form.showError();
    }

    try {
      setIsLoading(true);
      const response = await analysisApi.analyzeText(text.value);
      currentAnalysisStore.setAnalysis(response.data);
      dataStore.refreshHistory();
      form.reset();
    } catch (err) {
      notification.error("Erreur lors de l'analyse");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <h2>
        <FileText size={20} />
        Texte à analyser
      </h2>
      <textarea {...text.props} ref={textareaRef} />
      <div className="char-count">
        {text.value.length} / {MAX_TEXT_LENGTH}
      </div>

      {text.errorMessage && (
        <div className="error-message">
          <AlertCircle size={16} />
          {text.errorMessage}
        </div>
      )}

      <button onClick={handleSubmit} className="btn btn-primary" disabled={!text.valid || isLoading}>
        {isLoading ? (
          <>
            <span className="spinner" />
            Analyse...
          </>
        ) : (
          <>
            <Activity size={18} />
            Analyser
          </>
        )}
      </button>
    </>
  );
};
