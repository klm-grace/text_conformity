import { modal } from '../../store/modalStore';

export function DeleteAllAnalysesConfirm({ onConfirm }: TC_DeleteAllAnalysesConfirmProps) {
  return (
    <div>
      <h2 className="confirm-dialog-title">Supprimer toutes les analyses</h2>
      <p>
        Êtes-vous sûr de vouloir supprimer <strong>TOUTES</strong> les analyses ?<br />
        Cette action est irréversible.
      </p>
      <div className="confirm-dialog-actions">
        <button className="btn-secondary" onClick={() => modal.close()}>
          Annuler
        </button>
        <button className="btn-danger" onClick={onConfirm}>
          Supprimer
        </button>
      </div>
    </div>
  );
}
