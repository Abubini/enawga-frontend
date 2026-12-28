import { useState } from 'react';
import { AdminAPI } from '../../lib/adminApi';
import { Modal } from '../../components/ui/Modal';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage } from '../../lib/http';
import { formatDate } from '../../lib/format';

const DURATIONS = [[1, '1 month'], [3, '3 months'], [6, '6 months'], [12, '1 year']];
const RANK = { free: 0, pro: 1, enterprise: 2 };

export default function PlanModal({ user, onClose, onDone }) {
  // can't go below what the user subscribed to
  const options = ['pro', 'enterprise'].filter((p) => RANK[p] >= RANK[user.paid_plan || 'free']);
  const [plan, setPlan] = useState(options[0]);
  const [months, setMonths] = useState(1);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const lowering = !!user.grant_expires_at && RANK[plan] < RANK[user.plan];
  const hasReason = reason.trim().length >= 5;

  const run = async (request, message) => {
    setBusy(true);
    try {
      await request();
      toast.success(message);
      await onDone();
      onClose();
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not update the plan.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={`Plan: ${user.email}`}
      footer={
        <>
          {user.revocable && (
            <button
              className="btn btn-danger"
              disabled={busy || !hasReason}
              onClick={() => run(() => AdminAPI.revokeGrant(user.id, reason.trim()), 'Granted plan removed.')}
            >
              Remove granted plan
            </button>
          )}
          <button
            className="btn btn-primary"
            disabled={busy || (lowering && !hasReason)}
            onClick={() => run(() => AdminAPI.grant(user.id, { plan, months, reason: reason.trim() || null }), 'Plan granted.')}
          >
            {busy ? 'Working…' : 'Grant plan'}
          </button>
        </>
      }
    >
      <p style={{ fontSize: 13, marginBottom: 12 }}>
        Current: <strong>{user.plan}</strong>
        {user.grant_expires_at && ` (granted until ${formatDate(user.grant_expires_at)})`}
        {user.paid_plan && `. Their own ${user.paid_plan} subscription is kept and can't be removed here.`}
      </p>
      <div className="field">
        <label>Plan</label>
        <select className="select" value={plan} onChange={(e) => setPlan(e.target.value)}>
          {options.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div className="field">
        <label>Duration (starts now)</label>
        <select className="select" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
          {DURATIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div className="field">
        <label>Reason (emailed to the user; required to remove or lower)</label>
        <input className="input" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
    </Modal>
  );
}