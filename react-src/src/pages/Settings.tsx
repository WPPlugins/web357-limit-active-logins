import { __, sprintf } from '@wordpress/i18n';
import { Navigate, useParams } from 'react-router-dom';
import { SaveBar } from '../components/SaveBar';
import { SubSidebar, SubSidebarItem } from '../components/SubSidebar';
import { Card, Field, Notice, NumberInput, Toggle, selectCls, textareaCls } from '../components/ui';
import { useSettings } from '../lib/settings';
import { IpMode, LoginMode } from '../lib/types';
import { useDraft } from '../lib/useDraft';

/** The Settings sections (sidebar items); also used for the breadcrumb. */
export function settingsSections(): SubSidebarItem[] {
  return [
    {
      id: 'general',
      label: __('General', 'web357-limit-active-logins'),
      icon: <><line x1="21" x2="14" y1="4" y2="4" /><line x1="10" x2="3" y1="4" y2="4" /><line x1="21" x2="12" y1="12" y2="12" /><line x1="8" x2="3" y1="12" y2="12" /><line x1="21" x2="16" y1="20" y2="20" /><line x1="12" x2="3" y1="20" y2="20" /><line x1="14" x2="14" y1="2" y2="6" /><line x1="8" x2="8" y1="10" y2="14" /><line x1="16" x2="16" y1="18" y2="22" /></>,
    },
    {
      id: 'ip',
      label: __('Visitor IP', 'web357-limit-active-logins'),
      icon: <><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></>,
    },
  ];
}

export default function SettingsPage() {
  const { section } = useParams();
  const { meta } = useSettings();
  const { draft, set, submit, saving, dirty, status, clearStatus } = useDraft([
    'max_active_logins', 'login_mode', 'idle_threshold_minutes', 'exempt_admins', 'ip_mode', 'trusted_proxies', 'keep_data_on_uninstall',
  ]);
  const sections = settingsSections();

  if (!sections.some((s) => s.id === section)) return <Navigate to="/settings/general" replace />;

  const modes: { value: LoginMode; label: string; help: string }[] = [
    { value: 'block', label: __('Block', 'web357-limit-active-logins'), help: __('Reject the new login and tell the user to log out elsewhere first.', 'web357-limit-active-logins') },
    { value: 'allow', label: __('Allow', 'web357-limit-active-logins'), help: __('Accept the new login and log out the oldest session(s).', 'web357-limit-active-logins') },
    { value: 'logout_all', label: __('Logout all', 'web357-limit-active-logins'), help: __('Accept the new login and log out every other session.', 'web357-limit-active-logins') },
  ];

  const showCloudflareHint = meta?.forwardingHeaderPresent && draft.ip_mode === 'direct';

  // One draft and one form for all sections: edits survive switching sections, and Save stores them all.
  return (
    <div className="lal-flex lal-flex-1 lal-flex-col lg:lal-flex-row 2xl:lal-pr-64">
      <SubSidebar items={sections} basePath="/settings" label={__('Settings sections', 'web357-limit-active-logins')} />
      <form id="lal-settings-form" className="lal-w-full lal-min-w-0 lal-flex-1 lal-p-4 lg:lal-mx-auto lg:lal-max-w-7xl lg:lal-p-6" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <SaveBar formId="lal-settings-form" saving={saving} dirty={dirty} />
        {status && <Notice type={status.type} onDismiss={clearStatus}>{status.text}</Notice>}

        {section === 'general' && (
          <>
            <Card id="limit" title={__('Login limit', 'web357-limit-active-logins')}>
              <Field
                label={__('Maximum active logins', 'web357-limit-active-logins')}
                help={__('How many devices can be logged in to the same account at the same time (1–2500). Can be changed per user on their profile screen.', 'web357-limit-active-logins')}
                render={(id) => <NumberInput id={id} min={1} max={2500} value={draft.max_active_logins} onChange={(v) => set('max_active_logins', v)} />}
              />
              <Field
                label={__('When the limit is reached', 'web357-limit-active-logins')}
                render={(id) => (
                  <fieldset id={id} className="lal-m-0 lal-border-0 lal-p-0">
                    <legend className="screen-reader-text">{__('When the limit is reached', 'web357-limit-active-logins')}</legend>
                    {modes.map((m) => (
                      <label key={m.value} className="lal-mb-2 lal-flex lal-cursor-pointer lal-items-start lal-gap-2 lal-text-sm">
                        <input type="radio" name="login_mode" className="lal-mt-0.5" value={m.value} checked={draft.login_mode === m.value} onChange={() => set('login_mode', m.value)} />
                        <span>
                          <strong>{m.label}</strong> <span className="lal-text-muted-foreground">— {m.help}</span>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                )}
              />
              <Field
                label={__('Idle sessions give way after', 'web357-limit-active-logins')}
                help={__('A session unused for this many minutes is ended when a new login needs its place, so a forgotten browser cannot lock anyone out.', 'web357-limit-active-logins')}
                render={(id) => (
                  <span className="lal-inline-flex lal-items-center lal-gap-2 lal-text-sm">
                    <NumberInput id={id} min={5} value={draft.idle_threshold_minutes} onChange={(v) => set('idle_threshold_minutes', v)} />
                    {__('minutes', 'web357-limit-active-logins')}
                  </span>
                )}
              />
              <Field
                label={__('Exempt administrators', 'web357-limit-active-logins')}
                help={__('Users who can manage options are never limited. Recommended, so you cannot lock yourself out.', 'web357-limit-active-logins')}
                render={(id) => <Toggle id={id} checked={!!draft.exempt_admins} onChange={(v) => set('exempt_admins', v)} />}
              />
            </Card>

            <Card id="uninstall" title={__('Uninstall', 'web357-limit-active-logins')}>
              <Field
                label={__('Keep data when the plugin is deleted', 'web357-limit-active-logins')}
                render={(id) => <Toggle id={id} checked={!!draft.keep_data_on_uninstall} onChange={(v) => set('keep_data_on_uninstall', v)} />}
              />
            </Card>
          </>
        )}

        {section === 'ip' && (
          <Card id="ip" title={__('Visitor IP address', 'web357-limit-active-logins')} description={__('Forwarding headers can be forged by anyone. Only trust them when your site really is behind that proxy.', 'web357-limit-active-logins')}>
            {showCloudflareHint && (
              <Notice type="warning">{__('This request came through a proxy (a forwarding header is present), but the plugin is set to use the direct connection address. If your site is behind Cloudflare or a load balancer, choose the matching option below.', 'web357-limit-active-logins')}</Notice>
            )}
            <Field
              label={__('How to detect the IP', 'web357-limit-active-logins')}
              help={meta && sprintf(
                /* translators: %s: IP address */
                __('Your IP as detected with the saved setting: %s', 'web357-limit-active-logins'),
                meta.currentIp,
              )}
              render={(id) => (
                <select id={id} className={selectCls} value={draft.ip_mode} onChange={(e) => set('ip_mode', e.target.value as IpMode)}>
                  <option value="direct">{__('Direct connection (REMOTE_ADDR)', 'web357-limit-active-logins')}</option>
                  <option value="cloudflare">{__('Behind Cloudflare', 'web357-limit-active-logins')}</option>
                  <option value="custom">{__('Behind my own proxy / load balancer', 'web357-limit-active-logins')}</option>
                </select>
              )}
            />
            {draft.ip_mode === 'custom' && (
              <Field
                label={__('Trusted proxy addresses', 'web357-limit-active-logins')}
                help={__('One IP or CIDR range per line. X-Forwarded-For is only read when the request comes from one of these.', 'web357-limit-active-logins')}
                render={(id) => <textarea id={id} rows={4} className={`${textareaCls} lal-font-mono`} value={draft.trusted_proxies} onChange={(e) => set('trusted_proxies', e.target.value)} />}
              />
            )}
          </Card>
        )}
      </form>
    </div>
  );
}
