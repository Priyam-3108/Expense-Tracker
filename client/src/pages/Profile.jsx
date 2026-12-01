import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usePrivacy } from '../context/PrivacyContext';
import { toast } from 'react-hot-toast';
import Switch from '../components/Switch';
import { formatDate } from '../utils/helpers';

const label = 'block text-sm text-gray-700 dark:text-[#a1a1a6] mb-1.5';
const half = 'md:max-w-[calc(50%-0.5rem)]';

// Settings read as rows: what the section is on the left, its controls on the right
const Section = ({ title, note, children }) => (
  <section className="grid gap-4 xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)] xl:gap-12 py-8 border-t border-gray-200 dark:border-white/[0.06]">
    <div>
      <h2 className="text-base font-medium text-gray-900 dark:text-[#ededed]">{title}</h2>
      <p className="mt-1 text-sm text-gray-500 dark:text-[#85858b] xl:max-w-[17rem]">{note}</p>
    </div>
    <div className="glass-card p-5 md:p-6">{children}</div>
  </section>
);

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { setPrivate } = usePrivacy();
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const privacyDefault = !!user?.privacyModeDefault;

  const [profileForm, setProfileForm] = useState({ name: '', email: '', currency: 'USD' });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        currency: user.currency || 'USD',
      });
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(profileForm);
    } finally {
      setLoading(false);
    }
  };

  const handlePrivacyDefaultChange = async (next) => {
    setSavingPrivacy(true)
    setPrivate(next) // immediate effect this session
    const result = await updateProfile({ privacyModeDefault: next })
    if (!result.success) {
      setPrivate(!next) // revert session — updateProfile already toasted the error
    }
    setSavingPrivacy(false)
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    setPasswordLoading(true);
    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const initial = (user?.name || user?.email || '?').trim().charAt(0).toUpperCase();
  const since = user?.createdAt ? formatDate(user.createdAt, 'MMMM yyyy') : null;
  const accountRows = [
    ['Account ID', <span className="font-mono text-xs break-all">{user?._id || '—'}</span>],
    ['Member since', user?.createdAt ? formatDate(user.createdAt, 'MMM d, yyyy') : '—'],
    ['Last updated', user?.updatedAt ? formatDate(user.updatedAt, 'MMM d, yyyy') : '—'],
    ['Status', (
      <span className="inline-flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-green-600 dark:bg-[#4cc38a]" />
        Active
      </span>
    )],
  ];

  return (
    <div className="pb-24 md:pb-0">
      <div>
        <h1 className="text-2xl md:text-[32px] leading-tight font-medium tracking-[-0.02em] text-gray-900 dark:text-[#ededed]">Profile</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-[#a1a1a6]">Your name, currency, password and privacy</p>
      </div>

      {/* Whose ledger this is */}
      <div className="mt-6 mb-8 flex items-center gap-4">
        <div className="h-14 w-14 shrink-0 rounded-full border border-gray-200 dark:border-white/[0.08] bg-white dark:bg-[#232325] flex items-center justify-center text-xl font-medium text-gray-900 dark:text-[#ededed]">
          {initial}
        </div>
        <div className="min-w-0">
          <p className="text-lg font-medium text-gray-900 dark:text-[#ededed] truncate">{user?.name || 'Your account'}</p>
          <p className="text-sm text-gray-500 dark:text-[#85858b] truncate">{user?.email}</p>
          {since && <p className="text-sm text-gray-500 dark:text-[#85858b]">Member since {since}</p>}
        </div>
      </div>

      <Section title="Details" note="Your name and email, and the currency every amount is shown in">
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="name" className={label}>Full name</label>
              <input
                type="text"
                id="name"
                name="name"
                autoComplete="name"
                value={profileForm.name}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, name: e.target.value }))}
                className="glass-input w-full"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className={label}>Email address</label>
              <input
                type="email"
                id="email"
                name="email"
                autoComplete="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm((prev) => ({ ...prev, email: e.target.value }))}
                className="glass-input w-full"
                required
              />
            </div>
          </div>

          <div className={half}>
            <label htmlFor="currency" className={label}>Currency</label>
            <select
              id="currency"
              name="currency"
              value={profileForm.currency}
              onChange={(e) => setProfileForm((prev) => ({ ...prev, currency: e.target.value }))}
              className="glass-input w-full"
              required
            >
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
              <option value="INR">Indian Rupee (₹)</option>
              <option value="GBP">British Pound (£)</option>
              <option value="JPY">Japanese Yen (¥)</option>
              <option value="CNY">Chinese Yuan (¥)</option>
              <option value="CAD">Canadian Dollar (C$)</option>
              <option value="AUD">Australian Dollar (A$)</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end">
            <button type="submit" disabled={loading} className="btn-primary btn-md">
              {loading ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </Section>

      <Section title="Privacy" note="Useful when you open the app in public or share your screen">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-gray-900 dark:text-[#ededed]">Hide amounts by default</p>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-[#85858b]">Masks every amount until you reveal it from the top bar</p>
          </div>
          <Switch
            checked={privacyDefault}
            onChange={handlePrivacyDefaultChange}
            disabled={savingPrivacy}
            aria-label="Hide amounts by default"
            className="shrink-0 disabled:opacity-50"
          />
        </div>
      </Section>

      <Section title="Password" note="At least 6 characters">
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className={half}>
            <label htmlFor="currentPassword" className={label}>Current password</label>
            <input
              type="password"
              id="currentPassword"
              name="currentPassword"
              autoComplete="current-password"
              value={passwordForm.currentPassword}
              onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))}
              className="glass-input w-full"
              required
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="newPassword" className={label}>New password</label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))}
                className="glass-input w-full"
                required
                minLength={6}
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className={label}>Confirm new password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                autoComplete="new-password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))}
                className="glass-input w-full"
                required
              />
            </div>
          </div>
          <div className="pt-2 flex justify-end">
            <button type="submit" disabled={passwordLoading} className="btn-primary btn-md">
              {passwordLoading ? 'Changing…' : 'Change password'}
            </button>
          </div>
        </form>
      </Section>

      <Section title="Account" note="Passwords are stored hashed, data travels over encrypted connections and sessions expire on their own">
        <dl className="-my-3 divide-y divide-gray-200 dark:divide-white/[0.06]">
          {accountRows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 py-3">
              <dt className="shrink-0 text-sm text-gray-500 dark:text-[#85858b]">{k}</dt>
              <dd className="min-w-0 text-right text-sm text-gray-900 dark:text-[#ededed]">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
  );
};

export default Profile;
