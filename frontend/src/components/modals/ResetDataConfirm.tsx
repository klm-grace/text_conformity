import { modal } from "../../store/modalStore";

export function ResetDataConfirm({ onConfirm }: TC_ResetDataConfirmProps) {
  return (
    <div>
      <h2 className="confirm-dialog-title">Réinitialiser les données</h2>
      <p>Tous vos changements seront réinitialisés et les données par défaut seront rechargées.</p>
      <p>Êtes-vous sûr de vouloir continuer ?</p>
      <div className="confirm-dialog-actions">
        <button className="btn-secondary" onClick={() => modal.close()}>
          Annuler
        </button>
        <button className="btn-danger" onClick={onConfirm}>
          Oui, réinitialiser
        </button>
      </div>
    </div>
  );
}
