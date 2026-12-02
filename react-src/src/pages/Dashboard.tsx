import { __, sprintf } from '@wordpress/i18n';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, buttonClass } from '../components/ui';
import { api } from '../lib/api';
import { useSettings } from '../lib/settings';
import SessionsCard from './Sessions';

export default function Dashboard() {
  const { settings } = useSettings();
  const [counts, setCounts] = useState<{ total: number; users: number } | null>(null);

  useEffect(() => {
    api.listSessions({ per_page: 1 }).then(({ data }) => setCounts({ total: data.total, users: data.users })).catch(() => setCounts(null));
  }, []);

  const modes: Record<string, string> = {
    block: __('Block the new login', 'web357-limit-active-logins'),
    allow: __('Allow it and log out the oldest session', 'web357-limit-active-logins'),
    logout_all: __('Allow it and log out all other sessions', 'web357-limit-active-logins'),
  };

  return (
    <>
      <div className="lal-mb-5 lal-grid lal-grid-cols-1 lal-gap-4 md:lal-grid-cols-3" data-lal="stats">
        <Stat label={__('Active sessions', 'web357-limit-active-logins')} value={counts ? String(counts.total) : '…'} />
        <Stat label={__('Users logged in', 'web357-limit-active-logins')} value={counts ? String(counts.users) : '…'} />
        <Stat label={__('Maximum active logins', 'web357-limit-active-logins')} value={String(settings?.max_active_logins ?? '')} />
      </div>
      <SessionsCard />
      <Card id="behaviour" title={__('Current behaviour', 'web357-limit-active-logins')} actions={<Link className={buttonClass('secondary')} to="/settings">{__('Change settings', 'web357-limit-active-logins')}</Link>}>
        <ul className="lal-m-0 lal-ml-5 lal-list-disc lal-text-sm lal-leading-7">
          <li>{sprintf(
            /* translators: %d: maximum active logins */
            __('Each account may be logged in on %d device(s) at the same time.', 'web357-limit-active-logins'),
            settings?.max_active_logins ?? 1,
          )}</li>
          <li>{__('When the limit is reached:', 'web357-limit-active-logins')} {modes[settings?.login_mode ?? 'block']}</li>
          <li>{sprintf(
            /* translators: %d: minutes */
            __('Sessions idle for more than %d minutes give their place to a new login.', 'web357-limit-active-logins'),
            settings?.idle_threshold_minutes ?? 30,
          )}</li>
          <li>{settings?.exempt_admins
            ? __('Administrators are not limited.', 'web357-limit-active-logins')
            : __('Administrators are limited too.', 'web357-limit-active-logins')}</li>
        </ul>
      </Card>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="lal-rounded-lg lal-border lal-bg-card lal-p-4 lal-shadow-card">
      <div className="lal-text-xs lal-font-medium lal-text-muted-foreground">{label}</div>
      <div className="lal-mt-1 lal-text-2xl lal-font-semibold">{value}</div>
    </div>
  );
}
