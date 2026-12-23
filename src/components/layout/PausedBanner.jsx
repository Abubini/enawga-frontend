import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BillingAPI } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export default function PausedBanner() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [data, setData] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const reload = () => setVersion((v) => v + 1);
    window.addEventListener('resources-changed', reload);
    return () => window.removeEventListener('resources-changed', reload);
  }, []);

  useEffect(() => {
    BillingAPI.resources().then((r) => setData(r.data)).catch(() => setData(null));
  }, [pathname, user?.plan, version]);

  if (!data || pathname === '/app/resources') return null;
  const paused = Object.values(data.items).flat().filter((i) => !i.live).length;
  if (!paused) return null;

  const [, kind, id] = pathname.match(/^\/app\/(hosted|api|github)\/([^/]+)/) || [];
  const current = kind && data.items[kind].find((i) => i.id === id || i.repo_id === id);
  const free = data.plan === 'free';

  return (
    <div className="card card-pad mb-4 flex items-center justify-between" role="status" style={{ flexWrap: 'wrap', gap: 12 }}>
      <span className="text-warning" style={{ fontSize: 13.5 }}>
        {current && !current.live
          ? 'This is paused: you can view or delete it, but not use or change it.'
          : `${paused} item${paused === 1 ? ' is' : 's are'} paused ${free ? 'on the Free plan' : 'because of your plan limits'}. Nothing was deleted.`}
      </span>
      <Link className="btn btn-primary btn-sm" to={free ? '/app/billing' : '/app/resources'}>
        {free ? 'View plans' : 'Choose what stays live'}
      </Link>
    </div>
  );
}