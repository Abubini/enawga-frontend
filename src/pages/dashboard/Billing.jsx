import { useEffect, useState } from 'react';
import { Check, CreditCard } from 'lucide-react';
import { BillingAPI } from '../../lib/api';
import { PLANS } from '../../lib/plans';
import { PageLoader, StatusBadge } from '../../components/ui/Primitives';
import { ConfirmDialog } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage } from '../../lib/http';
import { formatDate, formatNumber } from '../../lib/format';
import '../public/Landing.css';
import './Dashboard.css';

export default function Billing() {
  const { user, refreshUser } = useAuth();
  const [subscription, setSubscription] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cycle, setCycle] = useState('monthly');
  const [pending, setPending] = useState(null); // plan waiting for confirmation
  const [working, setWorking] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const toast = useToast();

  const load = async () => {
    try {
      // subscription first: it applies any due plan change before history is read
      const sub = await BillingAPI.subscription();
      const hist = await BillingAPI.history();
      setSubscription(sub.data);
      setHistory(hist.data);
      await refreshUser();
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not load billing information.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const run = async (request) => {
    setWorking(true);
    try {
      const { data } = await request();
      toast.success(data.message);
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Something went wrong. Please try again.'));
    } finally {
      await load();
      setWorking(false);
      setPending(null);
      setConfirmCancel(false);
    }
  };

  // What the button on a plan card does, given the current subscription
  const planAction = (p) => {
    const currentId = subscription?.plan || user?.plan || 'free';
    if (p.id === 'free') return { label: currentId === 'free' ? 'Current plan' : 'Included', disabled: true };
    const rank = (id) => PLANS.findIndex((x) => x.id === id);
    const starts = formatDate(subscription?.expires_at);
    const later = !!subscription?.scheduled || !!subscription?.in_grace;
    const gift = subscription?.source === 'admin';

    if (rank(p.id) > rank(currentId)) {
      return {
        label: currentId === 'free' ? `Subscribe to ${p.name}` : `Upgrade to ${p.name}`,
        confirm: gift
          ? `${p.name} starts now and replaces your complimentary plan${subscription.paused_plan ? ' and your paused paid plan' : ''}.`
          : subscription
          ? `${p.name} starts now and replaces your ${subscription.plan} plan. Remaining days are not carried over.`
          : `${p.name} (${cycle}) starts now.`,
      };
    }
    if (!subscription) return { label: p.id === currentId ? 'Current plan' : p.name, disabled: true };
    if (gift) {
      if (!subscription.can_renew) return { label: p.id === currentId ? 'Current plan' : p.name, disabled: true };
      return { label: `Choose ${p.name} for later`, confirm: `${p.name} (${cycle}) starts on ${starts}.` };
    }

    const same = p.id === subscription.plan && cycle === subscription.billing_cycle;
    if (same) {
      if (!subscription.can_renew) return { label: 'Current plan', disabled: true };
      return { label: 'Renew', confirm: `Your next ${p.name} period is added after ${starts}.` };
    }
    const label = p.id === subscription.plan ? `Switch to ${cycle}` : `Downgrade to ${p.name}`;
    const confirm = subscription.in_grace
      ? `${p.name} (${cycle}) starts now.`
      : `${p.name} (${cycle}) starts on ${starts}. You keep your current plan until then.`;
    return { label, confirm, disabled: later && !!subscription.scheduled };
  };
  // during a complimentary plan, "cancelled" refers to the paused paid plan
  const cancelled = subscription?.source === 'admin' ? subscription.paused_cancelled : subscription?.cancel_at_period_end;

  if (loading) return <PageLoader label="Loading billing information…" />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Billing</h1>
          <p>Manage your Enawga plan and payment history. Telebirr payment is coming soon, so plans are free to activate for now.</p>
        </div>
      </div>

      {subscription && (
        <div className="card card-pad mb-6">
          <div className="flex items-center justify-between" style={{ flexWrap: 'wrap', gap: 12 }}>
            <div>
              <p style={{ fontSize: 12, color: 'var(--color-slate)', marginBottom: 4 }}>Current subscription</p>
              <div className="flex items-center gap-2">
                <span className="badge badge-gold" style={{ fontSize: 14, padding: '4px 12px' }}>{subscription.plan.toUpperCase()}</span>
                <StatusBadge status={subscription.status} />
                <span className="badge badge-neutral">{subscription.source === 'admin' ? 'Complimentary' : subscription.billing_cycle}</span>
                {cancelled && subscription.cancel_at_period_end && <span className="badge badge-warning">Cancels at period end</span>}
              </div>
            </div>
            <div className="text-center">
              <p style={{ fontSize: 12, color: 'var(--color-slate)' }}>Amount</p>
              <p style={{ fontWeight: 700, color: 'var(--color-navy)' }}>{formatNumber(subscription.amount_etb)} ETB</p>
            </div>
            <div className="text-center">
              <p style={{ fontSize: 12, color: 'var(--color-slate)' }}>
                {subscription.in_grace ? 'Expired on' : `Ends in ${subscription.days_left} day${subscription.days_left === 1 ? '' : 's'}`}
              </p>
              <p style={{ fontWeight: 700, color: 'var(--color-navy)' }}>{formatDate(subscription.expires_at)}</p>
            </div>
            {(subscription.source !== 'admin' || subscription.paused_plan) && (cancelled ? (
              <button className="btn btn-primary btn-sm" disabled={working} onClick={() => run(BillingAPI.resume)}>Resume paid plan</button>
            ) : (
              <button className="btn btn-outline btn-sm" disabled={working} onClick={() => setConfirmCancel(true)}>Cancel plan</button>
            ))}
          </div>
          {subscription.paused_plan && (
            <p style={{ marginTop: 12, fontSize: 13 }}>
              Your paid <strong style={{ textTransform: 'capitalize' }}>{subscription.paused_plan}</strong> plan is paused with {subscription.paused_days} day(s) left. It resumes when the complimentary plan ends.
              {cancelled ? ' It is set to end after those days.' : ''}
            </p>
          )}
          {subscription.in_grace && (
            <p className="text-warning" style={{ marginTop: 12, fontSize: 13 }}>
              Your plan has ended. Renew before {formatDate(subscription.grace_ends_at)} to keep your features.
            </p>
          )}
          {subscription.scheduled && (
            <div className="flex items-center gap-3" style={{ marginTop: 12, flexWrap: 'wrap', fontSize: 13 }}>
              <span>
                Next: <strong style={{ textTransform: 'capitalize' }}>{subscription.scheduled.plan}</strong> ({subscription.scheduled.billing_cycle}) from {formatDate(subscription.scheduled.starts_at)}
              </span>
              <button className="btn btn-ghost btn-sm" disabled={working} onClick={() => run(BillingAPI.removeScheduled)}>Remove</button>
            </div>
          )}
        </div>
      )}

      <div className="section-title">
        <h2 style={{ fontSize: 17 }}>Available plans</h2>
        <div className="flex gap-2">
          <button className={`btn btn-sm ${cycle === 'monthly' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setCycle('monthly')}>Monthly</button>
          <button className={`btn btn-sm ${cycle === 'annual' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setCycle('annual')}>Annual</button>
        </div>
      </div>

      <div className="pricing-grid mb-8">
        {PLANS.map((p) => {
          const price = cycle === 'annual' ? p.annualEtb : p.monthlyEtb;
          const action = planAction(p);
          return (
            <div key={p.id} className={`card price-card ${p.featured ? 'featured' : ''}`}>
              {p.featured && <span className="featured-tag">Most popular</span>}
              <h3>{p.name}</h3>
              <p className="price-sub">{p.tagline}</p>
              <div className="price-amount">
                {price === 0 ? 'Free' : `${price.toLocaleString()} ETB`}
                {price > 0 && <span>{cycle === 'annual' ? '/yr' : '/mo'}</span>}
              </div>
              <ul className="price-features">
                {p.features.map((f) => <li key={f}><Check size={15} /> {f}</li>)}
              </ul>
              <button
                className={`btn btn-block ${action.disabled ? 'btn-outline' : 'btn-primary'}`}
                disabled={action.disabled || working}
                onClick={() => setPending({ plan: p, ...action })}
              >
                {!action.disabled && <CreditCard size={15} />} {action.label}
              </button>
            </div>
          );
        })}
      </div>

      <div className="section-title"><h2 style={{ fontSize: 17 }}>Billing history</h2></div>
      {!history.length ? (
        <p style={{ fontSize: 13.5 }}>No billing history yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td style={{ textTransform: 'capitalize' }}>{h.plan}</td>
                  <td>{h.source === 'admin' ? 'Complimentary' : `${formatNumber(h.amount_etb)} ETB`}</td>
                  <td><StatusBadge status={h.status} /></td>
                  <td>{formatDate(h.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!pending}
        onClose={() => setPending(null)}
        onConfirm={() => run(() => BillingAPI.subscribe({ plan: pending.plan.id, billing_cycle: cycle }))}
        title={pending?.label}
        message={pending?.confirm}
        confirmLabel="Confirm"
        danger={false}
        loading={working}
      />

      <ConfirmDialog
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        onConfirm={() => run(BillingAPI.cancel)}
        title="Cancel your subscription?"
        message="You'll keep access until the end of the current period, then move to the Free plan. Any upcoming plan is removed."
        confirmLabel="Cancel subscription"
        loading={working}
      />
    </div>
  );
}