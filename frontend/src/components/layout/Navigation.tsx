import { History, Home, Menu, RotateCcw, Shield, Terminal, X } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import { analysisApi } from "../../services/api.analysis";
import { useDataStore } from "../../store/dataStore";
import { modal } from "../../store/modalStore";
import { notification } from "../../store/notificationStore";
import { debounce } from "../../utils/debounce.utils";
import { ResetDataConfirm } from "../modals/ResetDataConfirm";
import { ThemeToggle } from "../ui/ThemeToggle";

export function Navigation() {
  const isShuffling = useDataStore((store) => store.isShuffling);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleResetInternal = useCallback(async () => {
    modal.close();
    try {
      await analysisApi.resetData();
      notification.delay(400).success("Données réinitialisées avec succès");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Erreur lors de la réinitialisation";
      notification.delay(400).error(message);
    }
  }, []);

  const handleReset = useCallback(() => {
    modal.setContent(<ResetDataConfirm onConfirm={handleResetInternal} />).open();
  }, []);

  // Debounce reset to prevent spam
  const handleResetDebounced = useMemo(() => debounce(handleReset, 2000), []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  return (
    <>
      <nav className="navigation">
        <div className="nav-container">
          <div className="nav-brand">
            <Shield className="nav-logo" size={28} />
            <h1>Conformité Texte</h1>
          </div>

          <div className="nav-actions">
            <button className="nav-hamburger" onClick={() => setIsDrawerOpen(!isDrawerOpen)}>
              <Menu size={24} />
            </button>
            <ThemeToggle />
          </div>

          <div className="nav-links">
            <NavLink to="/" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <Home size={18} />
              <span>Accueil</span>
            </NavLink>

            <NavLink to="/history" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <History size={18} />
              <span>Historique</span>
            </NavLink>

            <NavLink to="/logs" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              <Terminal size={18} />
              <span>Logs</span>
            </NavLink>

            <button className="nav-link nav-button" onClick={handleResetDebounced} disabled={isShuffling}>
              <RotateCcw size={18} />
              <span>{isShuffling ? "Réinitialisation..." : "Réinitialiser les données"}</span>
            </button>

            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {isDrawerOpen && <div className="drawer-overlay" onClick={closeDrawer} />}
      <div className={`drawer ${isDrawerOpen ? "drawer-open" : ""}`}>
        <div className="drawer-header">
          <h2>Menu</h2>
          <button className="drawer-close" onClick={closeDrawer}>
            <X size={24} />
          </button>
        </div>
        <div className="drawer-links">
          <NavLink
            to="/"
            className={({ isActive }) => (isActive ? "drawer-link active" : "drawer-link")}
            onClick={closeDrawer}
          >
            <Home size={20} />
            <span>Accueil</span>
          </NavLink>

          <NavLink
            to="/history"
            className={({ isActive }) => (isActive ? "drawer-link active" : "drawer-link")}
            onClick={closeDrawer}
          >
            <History size={20} />
            <span>Historique</span>
          </NavLink>

          <NavLink
            to="/logs"
            className={({ isActive }) => (isActive ? "drawer-link active" : "drawer-link")}
            onClick={closeDrawer}
          >
            <Terminal size={20} />
            <span>Logs</span>
          </NavLink>

          <button
            className="drawer-link drawer-button"
            onClick={() => {
              handleResetDebounced();
              closeDrawer();
            }}
            disabled={isShuffling}
          >
            <RotateCcw size={20} />
            <span>{isShuffling ? "Réinitialisation..." : "Réinitialiser les données"}</span>
          </button>
        </div>
      </div>
    </>
  );
}
