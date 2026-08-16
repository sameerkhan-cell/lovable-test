import { useState } from 'react';
import { cn, getDisplayName } from '@/lib/utils/cn';
import { resolveMediaUrl } from '@/lib/utils/media';

export function Avatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);
  const imageUrl = resolveMediaUrl(src);

  if (imageUrl && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={name}
        onError={() => setImgError(true)}
        className={cn('h-9 w-9 rounded-full object-cover bg-muted', className)}
      />
    );
  }

  const initials = name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary',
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
  avatarUrl,
  className,
}: {
  firstName?: string | null;
  lastName?: string | null;
  email?: string;
  avatarUrl?: string | null;
  className?: string;
}) {
  return (
    <Avatar
      name={getDisplayName(firstName, lastName, email)}
      src={avatarUrl}
      className={className}
    />
  );
}
