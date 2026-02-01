import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Terminal, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { config } from "../config/env";

type TabType = "raw" | "formatted";

export function LogsPage() {
  const [logs, setLogs] = useState<TC_LogEntry[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("raw");
  const [expandedLogs, setExpandedLogs] = useState<Set<number>>(new Set());
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const logsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const eventSource = new EventSource(`${config.loggerUrl}/logs/stream`);

    eventSource.onopen = () => {
      setIsConnected(true);
    };

    eventSource.onmessage = (event) => {
      const log: TC_LogEntry = JSON.parse(event.data);
      setLogs((prev) => [...prev, log]);
    };

    eventSource.onerror = () => {
      setIsConnected(false);
    };

    eventSourceRef.current = eventSource;

    return () => {
      eventSource.close();
    };
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    const container = logsContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isAtTop = scrollTop < 100;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 100;

      setShowScrollTop(!isAtTop);
      setShowScrollBottom(!isAtBottom);
    };

    container.addEventListener("scroll", handleScroll);
    handleScroll(); // Initial check

    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    logsContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleTestBackend = async () => {
    setIsTesting(true);
    try {
      await fetch(`${config.apiUrl}/health`);
    } catch (error) {
      console.error("Backend health check failed:", error);
    } finally {
      setTimeout(() => setIsTesting(false), 1000);
    }
  };

  const toggleLogExpanded = (index: number) => {
    setExpandedLogs((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const getLogColor = (type: string) => {
    switch (type) {
      case "ERROR":
        return "var(--error)";
      case "WARNING":
        return "var(--warning)";
      case "INFO":
        return "var(--primary)";
      case "DEBUG":
        return "var(--debug)";
      default:
        return "var(--text)";
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>
          <Terminal size={24} />
          Logs en temps réel
        </h1>
        <div className="logs-actions">
          <button className="test-button" onClick={handleTestBackend} disabled={isTesting}>
            <Zap size={16} />
            {isTesting ? "Testing..." : "Test Backend"}
          </button>
          <div className="connection-status">
            <span
              className="status-indicator"
              style={{
                backgroundColor: isConnected ? "var(--success)" : "var(--error)",
              }}
            />
            {isConnected ? "Connecté" : "Déconnecté"}
          </div>
        </div>
      </div>

      <div className="logs-tabs">
        <button className={`logs-tab ${activeTab === "raw" ? "active" : ""}`} onClick={() => setActiveTab("raw")}>
          Raw
        </button>
        <button
          className={`logs-tab ${activeTab === "formatted" ? "active" : ""}`}
          onClick={() => setActiveTab("formatted")}
        >
          Formatted
        </button>
      </div>

      <div className="logs-container" ref={logsContainerRef}>
        {logs.length === 0 ? (
          <div className="logs-empty">
            <Terminal size={48} style={{ opacity: 0.3 }} />
            <p>En attente de logs...</p>
          </div>
        ) : activeTab === "raw" ? (
          logs.map((log, index) => (
            <div key={index} className="log-raw">
              <span className="log-raw-time">{new Date(log.timestamp).toLocaleTimeString("fr-FR")}</span>
              <span className="log-raw-type" style={{ color: getLogColor(log.type) }}>
                [{log.type}]
              </span>
              <span className="log-raw-service">[{log.service}]</span>
              <span className="log-raw-intent">[{log.intent}]</span>
              {log.flow && <span className="log-raw-flow">[{log.flow}]</span>}
              <span className="log-raw-message">{log.message}</span>
              {log.data && <span className="log-raw-data"> {JSON.stringify(log.data)}</span>}
              {log.error && <span className="log-raw-error"> ERROR: {log.error}</span>}
            </div>
          ))
        ) : (
          logs.map((log, index) => (
            <div key={index} className="log-entry" style={{ borderLeftColor: getLogColor(log.type) }}>
              <div className="log-header">
                <span className="log-timestamp">{new Date(log.timestamp).toLocaleString("fr-FR")}</span>
                <span className="log-type" style={{ backgroundColor: getLogColor(log.type) }}>
                  {log.type}
                </span>
                <span className="log-service">[{log.service}]</span>
                <span className="log-intent">{log.intent}</span>
              </div>
              <div className="log-message">{log.message}</div>
              {log.data && (
                <div className="log-data-wrapper">
                  <button className="log-data-toggle" onClick={() => toggleLogExpanded(index)}>
                    {expandedLogs.has(index) ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    <span>Data</span>
                  </button>
                  {expandedLogs.has(index) && (
                    <div className="log-data">
                      <pre>{JSON.stringify(log.data, null, 2)}</pre>
                    </div>
                  )}
                </div>
              )}
              {log.error && <div className="log-error">ERROR: {log.error}</div>}
            </div>
          ))
        )}
        <div ref={logsEndRef} />
      </div>

      {/* Scroll Buttons */}
      {showScrollTop && (
        <button className="scroll-button scroll-top" onClick={scrollToTop} title="Scroll to top">
          <ArrowUp size={20} />
        </button>
      )}
      {showScrollBottom && (
        <button className="scroll-button scroll-bottom" onClick={scrollToBottom} title="Scroll to bottom">
          <ArrowDown size={20} />
        </button>
      )}
    </div>
  );
}
