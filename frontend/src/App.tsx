import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { LoadingOverlay } from "./components/ui/LoadingOverlay";
import { Modal } from "./components/modals/Modal";
import { Navigation } from "./components/layout/Navigation";
import { Notification } from "./components/ui/Notification";
import { HistoryPage } from "./pages/HistoryPage";
import { HomePage } from "./pages/HomePage";
import { LogsPage } from "./pages/LogsPage";
import { dataStore, useDataStore } from "./store/dataStore";
import { settingsStore } from "./store/settingsStore";
import { themeStore } from "./store/themeStore";
import "./styles/App.css";

function App() {
  const isInitializingData = useDataStore("isInitializingData");
  const isShuffling = useDataStore("isShuffling");

  useEffect(() => {
    themeStore.init();
    dataStore.loadData();
    settingsStore.loadSettings();
  }, []);

  return (
    <BrowserRouter>
      <div className="app">
        <div className="app-background">
          <div className="app-background-dots" />
        </div>

        <Navigation />

        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="/logs" element={<LogsPage />} />
          </Routes>
        </main>

        <footer className="app-footer">
          <p>Service d'analyse de conformité de texte © 2026</p>
        </footer>

        <Modal />
        <Notification />
        {(isInitializingData || isShuffling) && <LoadingOverlay />}
      </div>
    </BrowserRouter>
  );
}

export default App;
