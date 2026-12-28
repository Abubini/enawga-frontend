import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, KeyRound } from 'lucide-react';
import { UsersAPI, AuthAPI } from '../../lib/api';
import DeleteAccount from './DeleteAccount';
import { PlanBadge } from '../../components/ui/Primitives';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage, setAccessToken } from '../../lib/http';
import { formatDate } from '../../lib/format';
import './Dashboard.css';

const SECTIONS = ['Profile', 'Security', 'Danger zone'];

export default function Settings() {
  const { user, refreshUser, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [section, setSection] = useState('Profile');

  const [name, setName] = useState(user?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await UsersAPI.update({ name });
      await refreshUser();
      toast.success('Profile updated.');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPw.length < 8) {
      toast.error('New password must be at least 8 characters.');
      return;
    }
    setChangingPw(true);
    try {
      const { data } = await AuthAPI.changePassword({ current_password: currentPw, new_password: newPw });
      setAccessToken(data.access_token);
      toast.success('Password changed. Other devices were signed out.');
      setCurrentPw('');
      setNewPw('');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not change password.'));
    } finally {
      setChangingPw(false);
    }
  };

  const emailPasswordLink = async () => {
    try {
      await AuthAPI.forgotPassword({ email: user.email });
      toast.success('Check your email for the link.');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not send the link.'));
    }
  };

  const signOutEverywhere = async () => {
    try {
      await AuthAPI.logoutAll();
      await logout();
      navigate('/login');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not sign out.'));
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Account settings</h1>
          <p>Manage your profile, security, and account preferences.</p>
        </div>
      </div>

      <div className="settings-grid">
        <nav className="settings-nav">
          {SECTIONS.map((s) => (
            <button key={s} className={section === s ? 'active' : ''} onClick={() => setSection(s)}>{s}</button>
          ))}
        </nav>

        <div>
          {section === 'Profile' && (
            <form className="card card-pad" style={{ maxWidth: 480 }} onSubmit={handleSaveProfile}>
              <div className="flex items-center gap-3 mb-6">
                <div className="avatar" style={{ width: 52, height: 52, fontSize: 20 }}>{(user?.name || '?').charAt(0).toUpperCase()}</div>
                <div>
                  <p style={{ fontWeight: 700, color: 'var(--color-navy)' }}>{user?.name}</p>
                  <PlanBadge plan={user?.plan} />
                </div>
              </div>
              <div className="field">
                <label>Full name</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="field">
                <label>Email address</label>
                <input className="input" value={user?.email} disabled />
              </div>
              <div className="field">
                <label>Member since</label>
                <input className="input" value={formatDate(user?.created_at)} disabled />
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                <Save size={15} /> {savingProfile ? 'Saving…' : 'Save changes'}
              </button>
            </form>
          )}

          {section === 'Security' && (
            <form className="card card-pad" style={{ maxWidth: 480 }} onSubmit={handleChangePassword}>
              <div className="flex items-center gap-2 mb-4">
                <KeyRound size={17} className="text-primary" />
                <h3 style={{ fontSize: 15.5 }}>Change password</h3>
              </div>
              {!user?.has_password ? (
                <div className="alert alert-info">
                  You sign in with Google.{' '}
                  <button type="button" className="btn btn-ghost btn-sm" onClick={emailPasswordLink}>Email me a link to set a password</button>
                </div>
              ) : (
                <>
                  <div className="field">
                    <label>Current password</label>
                    <input className="input" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} required />
                  </div>
                  <div className="field">
                    <label>New password</label>
                    <input className="input" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} minLength={8} required />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={changingPw}>
                    {changingPw ? 'Updating…' : 'Update password'}
                  </button>
                </>
              )}
              <hr style={{ margin: '20px 0' }} />
              <button type="button" className="btn btn-outline btn-sm" onClick={signOutEverywhere}>Sign out on all devices</button>
            </form>
          )}

          {section === 'Danger zone' && <DeleteAccount />}
        </div>
      </div>
    </div>
  );
}