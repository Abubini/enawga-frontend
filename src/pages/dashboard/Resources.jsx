import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BillingAPI } from '../../lib/api';
import { PageLoader } from '../../components/ui/Primitives';
import { useToast } from '../../context/ToastContext';
import { apiErrorMessage } from '../../lib/http';
import { formatNumber } from '../../lib/format';

const SECTIONS = [
  ['github', 'GitHub repositories'],
  ['hosted', 'Hosted chatbots'],
  ['api', 'API projects'],
];

export default function Resources() {
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const apply = (payload) => {
    setData(payload);
    setSelected(Object.fromEntries(
      SECTIONS.map(([k]) => [k, payload.items[k].filter((i) => i.live).map((i) => i.id)]),
    ));
  };

  const load = () => BillingAPI.resources(true)
    .then((r) => apply(r.data))
    .catch((err) => toast.error(apiErrorMessage(err, 'Could not load your resources.')));

  useEffect(() => { load(); }, []);

  if (!data) return <PageLoader label="Loading…" />;

  const free = data.plan === 'free';

  const toggle = (kind, id) => setSelected((s) => {
    const on = !s[kind].includes(id);
    const next = { ...s, [kind]: on ? [...s[kind], id] : s[kind].filter((x) => x !== id) };
    if (kind === 'github' && !on) {
      // bots and APIs built on this repository go off with it
      next.hosted = next.hosted.filter((x) => x !== id);
      next.api = next.api.filter((x) => x !== id);
    }
    return next;
  });

  const save = async () => {
    setSaving(true);
    try {
      apply((await BillingAPI.saveResources(selected)).data);
      window.dispatchEvent(new Event('resources-changed'));
      toast.success('Saved.');
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Could not save.'));
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Live resources</h1>
          <p>Choose what runs on your {data.plan} plan. Paused items keep all their data.</p>
        </div>
      </div>

      {free && <p className="mb-6">The Free plan can't run these. <Link to="/app/billing">View plans</Link></p>}

      {SECTIONS.map(([kind, title]) => {
        const items = data.items[kind];
        if (!items.length) return null;
        const limit = data.limits[kind];
        const full = limit !== null && selected[kind].length >= limit;
        return (
          <div key={kind} className="card card-pad mb-4">
            <h2 style={{ fontSize: 16, marginBottom: 8 }}>
              {title} ({selected[kind].length}/{limit ?? '∞'} live)
            </h2>
            {items.map((i) => {
              const checked = selected[kind].includes(i.id);
              const repoOff = kind !== 'github' && i.from_github && !selected.github.includes(i.id);
              return (
                <label key={i.id} className="flex items-center gap-3" style={{ padding: '8px 0' }}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={free || saving || repoOff || (!checked && full)}
                    onChange={() => toggle(kind, i.id)}
                  />
                  <span>{i.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-slate)' }}>
                    {formatNumber(i.tokens_30d)} tokens in 30 days{repoOff ? ' · turn on its repository first' : ''}
                  </span>
                </label>
              );
            })}
          </div>
        );
      })}

      {!free && <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>}
    </div>
  );
}