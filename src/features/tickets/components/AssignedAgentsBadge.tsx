import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { UserAvatar } from '@/components/ui/avatar';
import { getDisplayName } from '@/lib/utils/cn';
import { cn } from '@/lib/utils/cn';
import type { AssignedPerson } from '../utils/assigned-people';

export function AssignedAgentsBadge({
  people,
  size = 'md',
  showName = true,
  className,
}: {
  people: AssignedPerson[];
  size?: 'sm' | 'md';
  showName?: boolean;
  className?: string;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const avatarClass = size === 'sm' ? 'h-5 w-5 text-[9px]' : 'h-6 w-6 text-[10px]';
  const nameClass = size === 'sm' ? 'text-[10px] max-w-[80px]' : 'text-xs';

  const startCycle = useCallback(() => {
    if (people.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % people.length);
    }, 5000);
  }, [people.length]);

  useEffect(() => {
    setCurrentIndex(0);
    startCycle();
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [startCycle, people]);

  if (people.length === 0) {
    return (
      <span className={cn('text-[10px] font-medium italic text-muted-foreground', className)}>
        Unassigned
      </span>
    );
  }

  const displayedPerson = people[currentIndex] ?? people[0];
  const displayedName = getDisplayName(
    displayedPerson.firstName,
    displayedPerson.lastName,
    displayedPerson.email,
  );

  return (
    <>
      <button
        type="button"
        title={
          people.length > 1
            ? `${people.length} people assigned — click to see all`
            : `Assigned to ${displayedName}`
        }
        onClick={() => setModalOpen(true)}
        className={cn(
          'flex items-center gap-1.5 shrink-0 hover:text-amber-600 transition-colors cursor-pointer',
          className,
        )}
      >
        <UserAvatar
          firstName={displayedPerson.firstName}
          lastName={displayedPerson.lastName}
          email={displayedPerson.email}
          avatarUrl={displayedPerson.avatarUrl}
          className={avatarClass}
        />
        {showName && (
          <span className={cn('font-medium text-foreground truncate transition-all duration-300', nameClass)}>
            {displayedName}
          </span>
        )}
        {people.length > 1 && (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 text-[9px] font-bold text-white px-1">
            {people.length}
          </span>
        )}
      </button>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border bg-card shadow-2xl p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-foreground">Assigned People</h3>
                <span className="rounded-full bg-amber-600 text-white text-[10px] font-bold px-1.5 py-0.5">
                  {people.length}
                </span>
              </div>
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground cursor-pointer"
                onClick={() => setModalOpen(false)}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {people.map((person) => {
                const name = getDisplayName(person.firstName, person.lastName, person.email);
                return (
                  <div
                    key={person.id}
                    className="flex items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-2.5"
                  >
                    <UserAvatar
                      firstName={person.firstName}
                      lastName={person.lastName}
                      email={person.email}
                      avatarUrl={person.avatarUrl}
                      className="h-8 w-8 text-xs shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-xs text-foreground truncate">{name}</div>
                      <div className="text-[10px] text-muted-foreground truncate">{person.email}</div>
                    </div>
                    {person.role !== 'Assigned' && (
                      <span
                        className={cn(
                          'text-[9px] font-bold uppercase px-2 py-0.5 rounded-md border',
                          person.role === 'Creator'
                            ? 'bg-amber-600 text-white border-amber-600'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700',
                        )}
                      >
                        {person.role === 'Creator' ? 'Creator' : person.role}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
