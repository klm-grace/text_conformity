import { useEffect, useState } from 'react';
import { useNotificationStore } from '../../store/notificationStore';
import { useThemeStore } from '../../store/themeStore';
import { Info, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

const NOTIFICATION_ICONS: Record<string, JSX.Element> = {
  info: <Info size={20} />,
  success: <CheckCircle size={20} />,
  warning: <AlertTriangle size={20} />,
  error: <XCircle size={20} />,
};

const NOTIFICATION_COLORS_LIGHT: Record<string, { border: string; text: string }> = {
  info: { border: '#3b82f6', text: '#3b82f6' },
  success: { border: '#10b981', text: '#10b981' },
  warning: { border: '#f59e0b', text: '#f59e0b' },
  error: { border: '#ef4444', text: '#ef4444' },
};

const NOTIFICATION_COLORS_DARK: Record<string, { border: string; text: string }> = {
  info: { border: '#2563eb', text: '#60a5fa' },
  success: { border: '#059669', text: '#6ee7b7' },
  warning: { border: '#d97706', text: '#fbbf24' },
  error: { border: '#dc2626', text: '#fca5a5' },
};

export function Notification() {
  const { isVisible, message, type } = useNotificationStore();
  const resolvedTheme = useThemeStore((store) => store.resolvedTheme);
  const [isAnimating, setIsAnimating] = useState(false);

  const isDark = resolvedTheme === 'dark';

  useEffect(() => {
    if (isVisible) {
      setIsAnimating(true);
    } else {
      // Wait for exit animation before hiding
      const timer = setTimeout(() => setIsAnimating(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  if (!isAnimating && !isVisible) return null;

  const colors = isDark ? NOTIFICATION_COLORS_DARK : NOTIFICATION_COLORS_LIGHT;
  const color = colors[type];
  const icon = NOTIFICATION_ICONS[type];

  return (
    <div
      className={`notification-container ${isVisible ? 'notification-container-visible' : 'notification-container-hidden'}`}
      style={{
        background: isDark ? '#0f172a' : '#ffffff',
        border: `2px solid ${color.border}`,
        color: color.text,
      }}
    >
      <div className="notification-icon">{icon}</div>
      <div className="notification-message">{message}</div>
    </div>
  );
}
