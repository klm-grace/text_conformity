import { Monitor, Moon, Sun } from "lucide-react";
import { themeStore, useThemeStore } from "../../store/themeStore";

export function ThemeToggle() {
  const mode = useThemeStore("mode");

  const handleToggle = () => {
    const modes: Array<"light" | "dark" | "system"> = ["light", "dark", "system"];
    const currentIndex = modes.indexOf(mode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    themeStore.setMode(nextMode);
  };

  const getIcon = () => {
    switch (mode) {
      case "light":
        return <Sun size={18} />;
      case "dark":
        return <Moon size={18} />;
      case "system":
        return <Monitor size={18} />;
    }
  };

  return (
    <button className="nav-link nav-button theme-toggle" onClick={handleToggle} title="Changer le thème">
      {getIcon()}
    </button>
  );
}
