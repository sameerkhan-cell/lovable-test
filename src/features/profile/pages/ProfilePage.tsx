import { useEffect, useRef, useState } from 'react';
import { Building2, Camera, Loader2, Mail, Shield, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UserAvatar } from '@/components/ui/avatar';
import { useToast } from '@/components/feedback/ToastProvider';
import { cn, getDisplayName } from '@/lib/utils/cn';
import {
  settingsInputClass,
} from '@/features/settings/components/settings-ui';
import { appCardClass, appHeaderClass, appPageBg } from '@/features/analytics/utils/styles';
import { useAuthUser, usePermissions, useUpdateProfile, useUploadMyAvatar } from '@/features/auth/hooks';

export function ProfilePage() {
  const { data: user, isLoading } = useAuthUser();
  const { hasPermission } = usePermissions();
  const updateProfile = useUpdateProfile();
  const uploadAvatar = useUploadMyAvatar();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [organizationName, setOrganizationName] = useState('');

  const canEditCompany = hasPermission('organizations:update');

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName ?? '');
      setLastName(user.lastName ?? '');
      setOrganizationName(user.organizationName ?? '');
    }
  }, [user]);

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await updateProfile.mutateAsync({
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        ...(canEditCompany && organizationName.trim()
          ? { organizationName: organizationName.trim() }
          : {}),
      });
      toast.success('Profile updated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be 2MB or smaller');
      return;
    }

    try {
      await uploadAvatar.mutateAsync(file);
      toast.success('Profile photo updated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to upload photo');
    }
  };

  if (isLoading || !user) {
    return (
      <div className={cn('flex h-full items-center justify-center', appPageBg)}>
        <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
      </div>
    );
  }

  const displayName = getDisplayName(user.firstName, user.lastName, user.email);

  return (
    <div className={cn('flex h-full min-h-0 flex-col', appPageBg)}>
      <div className={appHeaderClass}>
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 border border-amber-400/60 dark:bg-amber-500/15 dark:border-amber-500/35">
            <User className="h-5 w-5 text-amber-800 dark:text-amber-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-foreground">My Profile</h1>
            <p className="text-xs font-semibold text-slate-600 dark:text-foreground/60">
              Photo, company name & personal details — sidebar mein yahi dikhega
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 md:p-6">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className={cn(appCardClass, 'p-5 md:p-6')}>
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              <div className="relative shrink-0">
                <UserAvatar
                  firstName={user.firstName}
                  lastName={user.lastName}
                  email={user.email}
                  avatarUrl={user.avatarUrl}
                  className="h-24 w-24 text-lg border-2 border-amber-400/70"
                />
                <button
                  type="button"
                  className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border border-slate-300 bg-white shadow-md hover:bg-slate-50 dark:border-border dark:bg-card"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadAvatar.isPending}
                  title="Change photo"
                >
                  {uploadAvatar.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4 text-slate-700 dark:text-foreground" />
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>

              <div className="min-w-0 text-center sm:text-left">
                <h2 className="text-lg font-bold text-slate-900 dark:text-foreground">{displayName}</h2>
                <p className="mt-0.5 flex items-center justify-center gap-1.5 text-sm font-medium text-slate-600 sm:justify-start dark:text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  {user.email}
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                  {user.roles.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-800 dark:border-border dark:bg-muted dark:text-foreground"
                    >
                      <Shield className="h-3 w-3" />
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className={cn(appCardClass, 'p-5 md:p-6 space-y-5')}>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-foreground">Workspace branding</h3>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-muted-foreground">
                Company name sidebar ke top par dikhega
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-sm font-bold text-slate-800 dark:text-foreground">
                <Building2 className="h-4 w-4 text-amber-700" />
                Company name
              </label>
              <Input
                className={settingsInputClass}
                placeholder="Your company name"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                disabled={!canEditCompany}
              />
              {!canEditCompany && (
                <p className="text-xs font-medium text-slate-500 dark:text-muted-foreground">
                  Only admins can change the company name.
                </p>
              )}
            </div>

            <div className="border-t border-slate-200 pt-5 dark:border-border">
              <h3 className="mb-3 text-sm font-bold text-slate-900 dark:text-foreground">Personal details</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  className={settingsInputClass}
                  placeholder="First name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
                <Input
                  className={settingsInputClass}
                  placeholder="Last name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={updateProfile.isPending}
              className="bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              {updateProfile.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save changes
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
