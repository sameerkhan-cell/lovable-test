import { cn, getDisplayName } from '@/lib/utils/cn';

export function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={cn(
        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-900/40 border border-emerald-500/30 text-xs font-bold text-emerald-300 shadow-inner',
        className,
      )}
    >
      {initials || '?'}
    </div>
  );
}

export function UserAvatar({
  firstName,
  lastName,
  email,
  className,
}: {
  firstName?: string | null;
  lastName?: string | null;
  email?: string;
  className?: string;
}) {
  return <Avatar name={getDisplayName(firstName, lastName, email)} className={className} />;
}
