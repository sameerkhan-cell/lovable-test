import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Command } from 'cmdk';
import { Loader2, Search, Ticket, User, Users } from 'lucide-react';
import { searchApi } from '@/features/search/api';
import { getDisplayName } from '@/lib/utils/cn';

export function CommandPalette() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('open-command-palette', onOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('open-command-palette', onOpen);
    };
  }, []);

  const { data, isFetching } = useQuery({
    queryKey: ['search', query],
    queryFn: () => searchApi.global(query),
    enabled: open && query.trim().length > 0,
  });

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  if (!open) return null;

  const results = data ?? { tickets: [], customers: [], users: [] };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 p-4 pt-[12vh]">
      <div className="w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
        <Command shouldFilter={false} className="bg-card">
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Command.Input
              value={query}
              onValueChange={setQuery}
              placeholder="Search tickets, clients, employees..."
              className="h-12 w-full bg-transparent text-sm outline-none"
              autoFocus
            />
            {isFetching && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          </div>
          <Command.List className="max-h-80 overflow-auto p-2">
            {!query.trim() && (
              <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                Type to search · <kbd className="rounded bg-muted px-1">Ctrl+K</kbd>
              </Command.Empty>
            )}
            {query.trim() && !isFetching && results.tickets.length === 0
              && results.customers.length === 0 && results.users.length === 0 && (
              <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
                No results
              </Command.Empty>
            )}

            {results.tickets.length > 0 && (
              <Command.Group heading="Tickets" className="text-xs text-muted-foreground">
                {results.tickets.map((t) => (
                  <Command.Item
                    key={t.id}
                    value={`ticket-${t.id}`}
                    onSelect={() => {
                      navigate(`/inbox?ticket=${t.id}`);
                      close();
                    }}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm aria-selected:bg-accent"
                  >
                    <Ticket className="h-4 w-4 text-primary" />
                    <div>
                      <div className="font-medium">#{t.ticketNumber} — {t.title}</div>
                      <div className="text-xs text-muted-foreground">{t.customerName}</div>
                    </div>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {results.customers.length > 0 && (
              <Command.Group heading="Clients" className="text-xs text-muted-foreground">
                {results.customers.map((c) => (
                  <Command.Item
                    key={c.id}
                    value={`customer-${c.id}`}
                    onSelect={() => {
                      navigate(`/customers/${c.id}`);
                      close();
                    }}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm aria-selected:bg-accent"
                  >
                    <User className="h-4 w-4 text-primary" />
                    <div>
                      <div className="font-medium">{c.displayName}</div>
                      <div className="text-xs text-muted-foreground">{c.phone ?? c.email ?? '—'}</div>
                    </div>
                  </Command.Item>
                ))}
              </Command.Group>
            )}

            {results.users.length > 0 && (
              <Command.Group heading="Employees" className="text-xs text-muted-foreground">
                {results.users.map((u) => (
                  <Command.Item
                    key={u.id}
                    value={`user-${u.id}`}
                    onSelect={() => {
                      navigate(`/users`);
                      close();
                    }}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm aria-selected:bg-accent"
                  >
                    <Users className="h-4 w-4 text-primary" />
                    <div>
                      <div className="font-medium">
                        {getDisplayName(u.firstName, u.lastName, u.email)}
                      </div>
                      <div className="text-xs text-muted-foreground">{u.email}</div>
                    </div>
                  </Command.Item>
                ))}
              </Command.Group>
            )}
          </Command.List>
          <div className="border-t border-border px-3 py-2 text-[10px] text-muted-foreground">
            Esc to close · Ctrl+K / ⌘K to open
          </div>
        </Command>
      </div>
      <button type="button" className="absolute inset-0 -z-10" onClick={close} aria-label="Close" />
    </div>
  );
}

export function useCommandPalette() {
  const [open, setOpen] = useState(false);
  return { open, setOpen };
}
