import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { CommandPalette } from '@/components/search/CommandPalette';

export function AppShell() {
  const openSearch = () => {
    window.dispatchEvent(new Event('open-command-palette'));
  };

  return (
    <div className="flex h-full min-h-screen">
      <Sidebar className="print:hidden" />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSearch={openSearch} className="print:hidden" />
        <main className="min-h-0 flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
