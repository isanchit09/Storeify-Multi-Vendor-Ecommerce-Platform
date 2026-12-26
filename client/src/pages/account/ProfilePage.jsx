import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, ShieldCheck, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { applyApiErrors, authApi, getErrorMessage } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { passwordSchema, profileSchema } from '../../lib/validation';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Field, Input } from '../../components/ui/Form';
import { ImageUploader } from '../../components/ui/ImageUploader';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    setValue: setProfileValue,
    watch,
    setError: setProfileErrorField,
    formState: { errors: profileErrors, isSubmitting: profileSaving },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      avatar: user?.avatar || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    setError: setPasswordErrorField,
    formState: { errors: passwordErrors, isSubmitting: passwordSaving },
  } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const avatar = watch('avatar');

  const onProfileSubmit = async (values) => {
    setProfileError('');
    try {
      const result = await authApi.updateProfile({
        name: values.name,
        phone: values.phone || '',
        avatar: values.avatar || null,
      });
      updateUser(result.user);
      toast.success('Your profile has been updated.');
    } catch (error) {
      applyApiErrors(error, setProfileErrorField);
      setProfileError(getErrorMessage(error, 'Could not save your profile.'));
    }
  };

  const onPasswordSubmit = async (values) => {
    setPasswordError('');
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });
      resetPassword();
      toast.success('Password updated.');
    } catch (error) {
      applyApiErrors(error, setPasswordErrorField);
      setPasswordError(getErrorMessage(error, 'Could not update your password.'));
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Avatar name={user?.name} src={avatar || user?.avatar} size="xl" />
            <div>
              <h2 className="font-display text-[24px] text-ink">Your details</h2>
              <p className="mt-1 text-[11px] text-muted">
                Signed in as {user?.email}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="brand">{user?.role}</Badge>
            <Badge tone="neutral">
              Joined {formatDate(user?.createdAt, { month: 'short', day: undefined })}
            </Badge>
          </div>
        </div>
      </div>

      <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <UserRound className="h-4 w-4 text-brand-700" />
          <h3 className="text-[13px] font-semibold text-ink">Profile</h3>
        </div>

        <div className="mt-5 grid gap-6 sm:grid-cols-[200px_1fr]">
          <ImageUploader
            label="Profile photo"
            value={avatar}
            onChange={(value) => setProfileValue('avatar', value, { shouldDirty: true })}
            folder="avatars"
            hint="Square images look best"
          />

          <div className="space-y-4">
            <Field label="Display name" error={profileErrors.name?.message} required>
              <Input
                invalid={Boolean(profileErrors.name)}
                placeholder="Your name"
                {...registerProfile('name')}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email address" hint="Email changes are not supported in this phase">
                <Input value={user?.email || ''} disabled readOnly />
              </Field>
              <Field label="Phone" error={profileErrors.phone?.message}>
                <Input
                  invalid={Boolean(profileErrors.phone)}
                  placeholder="+1 555 000 0000"
                  {...registerProfile('phone')}
                />
              </Field>
            </div>
          </div>
        </div>

        {profileError && (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11.5px] text-rose-700">
            {profileError}
          </p>
        )}

        <div className="mt-5 flex justify-end border-t border-line pt-4">
          <Button type="submit" variant="dark" size="sm" loading={profileSaving}>
            Save profile
          </Button>
        </div>
      </form>

      <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-brand-700" />
          <h3 className="text-[13px] font-semibold text-ink">Password</h3>
          <span className="ml-auto flex items-center gap-1 text-[9.5px] text-muted">
            <ShieldCheck className="h-3.5 w-3.5" />
            Hashed with bcrypt
          </span>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Field label="Current password" error={passwordErrors.currentPassword?.message} required>
            <Input
              type="password"
              autoComplete="current-password"
              invalid={Boolean(passwordErrors.currentPassword)}
              {...registerPassword('currentPassword')}
            />
          </Field>
          <Field
            label="New password"
            error={passwordErrors.newPassword?.message}
            hint="8+ characters, letter and number"
            required
          >
            <Input
              type="password"
              autoComplete="new-password"
              invalid={Boolean(passwordErrors.newPassword)}
              {...registerPassword('newPassword')}
            />
          </Field>
          <Field label="Confirm new password" error={passwordErrors.confirmPassword?.message} required>
            <Input
              type="password"
              autoComplete="new-password"
              invalid={Boolean(passwordErrors.confirmPassword)}
              {...registerPassword('confirmPassword')}
            />
          </Field>
        </div>

        {passwordError && (
          <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[11.5px] text-rose-700">
            {passwordError}
          </p>
        )}

        <div className="mt-5 flex justify-end border-t border-line pt-4">
          <Button type="submit" variant="secondary" size="sm" loading={passwordSaving}>
            Update password
          </Button>
        </div>
      </form>

      <p className="px-1 text-[10.5px] leading-relaxed text-muted">
        This demo stores account changes in memory. Restarting the API resets profiles, carts and
        orders to their seeded state.
      </p>
    </div>
  );
}
