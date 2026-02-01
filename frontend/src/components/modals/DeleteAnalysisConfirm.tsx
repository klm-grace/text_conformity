import { modal } from '../../store/modalStore';

export function DeleteAnalysisConfirm({ text, onConfirm }: TC_DeleteAnalysisConfirmProps) {
  return (
    <div>
      <h2 className="confirm-dialog-title">Supprimer cette analyse</h2>
      <p className="confirm-dialog-quote">"{text}"</p>
      <p>Êtes-vous sûr de vouloir supprimer cette analyse ?</p>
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
