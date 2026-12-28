import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { UsersAPI } from '../../lib/api';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage } from '../../lib/http';

export default function DeleteAccount() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0 closed, 1 what you lose, 2 identity, 3 e-mailed code
  const [preview, setPreview] = useState(null);
  const [agreed, setAgreed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (busy) return;
    setStep(0); setAgreed(false); setEmail(''); setPassword(''); setCode('');
  };

  const attempt = async (action) => {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  const open = () => attempt(async () => {
    setPreview((await UsersAPI.deletionPreview()).data);
    setStep(1);
  });

  const sendCode = () => attempt(async () => {
    await UsersAPI.sendDeletionCode();
    setStep(3);
  });

  const remove = () => attempt(async () => {
    await UsersAPI.deleteAccount({ confirm_email: email, code, password: password || null });
    toast.success('Your account is being permanently deleted.');
    await logout();
    navigate('/', { replace: true });
  });

  const next = {
    1: { label: 'Continue', disabled: !agreed, run: () => setStep(2) },
    2: { label: 'Email me a code', disabled: email.trim().toLowerCase() !== user.email || (user.has_password && !password), run: sendCode },
    3: { label: 'Delete forever', disabled: code.length !== 6, run: remove },
  }[step];

  return (
    <div className="card card-pad" style={{ maxWidth: 480, borderColor: 'var(--color-danger)' }}>
      <h3 style={{ fontSize: 15.5, marginBottom: 8 }}>Delete account</h3>
      <p style={{ fontSize: 13, marginBottom: 16 }}>Permanently removes your account and all its data. This cannot be undone.</p>
      <button className="btn btn-danger" onClick={open} disabled={busy}><Trash2 size={15} /> Delete my account</button>

      <Modal
        open={step > 0}
        onClose={close}
        title={`Delete account: step ${step} of 3`}
        footer={next && (
          <>
            <button className="btn btn-outline" onClick={close} disabled={busy}>Keep my account</button>
            <button className="btn btn-danger" onClick={next.run} disabled={busy || next.disabled}>
              {busy ? 'Working…' : next.label}
            </button>
          </>
        )}
      >
        {step === 1 && preview && (
          <>
            <p>You will permanently lose:</p>
            <ul style={{ margin: '8px 0 12px 18px' }}>
              <li>{preview.chatbots} chatbot(s), including their public links</li>
              <li>{preview.api_projects} API project(s) and their keys</li>
              <li>{preview.github_repos} connected GitHub repo(s) (your code on GitHub is not touched)</li>
              <li>{preview.documents} uploaded document(s), chat history and analytics</li>
              {preview.plan !== 'free' && <li>The rest of your {preview.plan} subscription</li>}
            </ul>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>I understand this can't be undone.</span>
            </label>
          </>
        )}
        {step === 2 && (
          <>
            <div className="field">
              <label>Type {user.email} to confirm</label>
              <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
            </div>
            {user.has_password && (
              <div className="field">
                <label>Password</label>
                <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
              </div>
            )}
          </>
        )}
        {step === 3 && (
          <div className="field">
            <label>Enter the 6-digit code we emailed you</label>
            <input className="input" inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
          </div>
        )}
      </Modal>
    </div>
  );
}