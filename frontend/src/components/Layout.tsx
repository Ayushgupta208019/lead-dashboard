import { LogOut, Moon, Sun } from "lucide-react";
import { Button } from "./Button";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user, logout } = useAuth();
  const { mode, toggleMode } = useTheme();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-950 dark:bg-gray-950 dark:text-gray-50">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-mint">Smart Leads</p>
            <h1 className="text-xl font-bold">Lead Management Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden text-right text-sm sm:block">
              <p className="font-medium">{user?.name}</p>
              <p className="text-xs capitalize text-gray-500 dark:text-gray-400">{user?.role}</p>
            </div>
            <Button variant="secondary" className="w-10 px-0" onClick={toggleMode} title="Toggle dark mode">
              {mode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" className="w-10 px-0" onClick={logout} title="Log out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
};

