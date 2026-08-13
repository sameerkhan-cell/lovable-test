import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from '@/components/search/CommandPalette';

export function AppShell() {
  const openSearch = () => {
    window.dispatchEvent(new Event('open-command-palette'));
  };

  return (
    <div className="flex h-full min-h-screen bg-background text-foreground transition-colors duration-200">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSearch={openSearch} />
        <main className="min-h-0 flex-1 overflow-hidden bg-background">
          <Outlet />
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
