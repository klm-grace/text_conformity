import { X } from "lucide-react";
import { ReactNode } from "react";
import { modal, useModalStore } from "../../store/modalStore";

export function Modal() {
  const { isOpen, content, externalyStyled } = useModalStore();

  if (!isOpen) return null;

  const renderContent = () => {
    if (typeof content === "function") {
      const ContentComponent = content as () => ReactNode;
      return <ContentComponent />;
    }
    return content as ReactNode;
  };

  return (
    <div data-ext-styled={externalyStyled} className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close" onClick={() => modal.close()}>
          <X size={20} />
        </button>
        <div className="modal-body-global">{renderContent()}</div>
      </div>
    </div>
  );
}
