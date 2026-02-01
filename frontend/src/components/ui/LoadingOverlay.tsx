export function LoadingOverlay() {
  return (
    <div className="loading-overlay">
      <div className="loading-overlay-content">
        <div className="spinner-large" />
        <p>Chargement des données...</p>
      </div>
    </div>
  );
}
