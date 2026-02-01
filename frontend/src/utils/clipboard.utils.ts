import { notification } from "../store/notificationStore";

export async function copyToClipboard(text: string): Promise<void> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      notification.success("Texte copié dans le presse-papiers");
    } else {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.select();
      // execCommand is deprecated, but 100% full suported. This is just a fallback to support everyone
      const success = document.execCommand("copy");
      document.body.removeChild(textArea);
      if (success) {
        notification.success("Texte copié dans le presse-papiers");
      } else {
        notification.error("Erreur lors de la copie");
      }
    }
  } catch (err) {
    notification.error("Erreur lors de la copie");
  }
}
