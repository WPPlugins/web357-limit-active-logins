import { __ } from '@wordpress/i18n';
import { ReactNode, useState } from 'react';
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ActionSlot } from './components/SaveBar';
import { SearchCommand } from './components/SearchCommand';
import { Icon, Notice, cn } from './components/ui';
import { config } from './lib/config';
import { SettingsProvider, useSettings } from './lib/settings';
import Dashboard from './pages/Dashboard';
import SettingsPage, { settingsSections } from './pages/Settings';

const HELP_URL = 'https://docs.web357.com/limit-active-logins-wordpress-plugin/intro';
const SUPPORT_URL = 'https://www.web357.com/support';
const COMPANY_URL = 'https://www.web357.com';

function productName(): string {
  return __('Limit Active Logins', 'web357-limit-active-logins');
}

/** The screens, shared by the tabs and the breadcrumb. */
function sections(): { to: string; label: string; icon: ReactNode }[] {
  return [
    { to: '/', label: __('Dashboard', 'web357-limit-active-logins'), icon: <><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></> },
    { to: '/settings', label: __('Settings', 'web357-limit-active-logins'), icon: <><path d="M20 7h-9" /><path d="M14 17H5" /><circle cx="17" cy="17" r="3" /><circle cx="7" cy="7" r="3" /></> },
  ];
}

const navLinkCls = 'lal-inline-flex lal-items-center lal-gap-1.5 lal-text-sm lal-text-nav-foreground/70 lal-no-underline lal-transition-colors hover:lal-text-nav-foreground';

function ExternalLink({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={navLinkCls}>
      {icon}
      {children}
      <span className="screen-reader-text"> {__('(opens in a new tab)', 'web357-limit-active-logins')}</span>
    </a>
  );
}

/** Dark top bar (Cookie Consent Manager style): the product name is the page's h1, then the section tabs, search and help links. */
function TopNav() {
  return (
    <header className="lal-flex lal-flex-wrap lal-items-center lal-gap-x-6 lal-gap-y-1 lal-bg-nav lal-px-3 lal-py-1 lal-text-nav-foreground">
      <div className="lal-flex lal-items-center lal-gap-2.5">
        <a href={COMPANY_URL} target="_blank" rel="noopener noreferrer" className="lal-block lal-h-7 lal-w-7 lal-shrink-0 lal-overflow-hidden lal-rounded-full lal-bg-white" title="Web357">
          <img src={`${config.imagesUrl}web357.png`} alt="Web357" width={28} height={28} className="lal-block lal-h-7 lal-w-7" />
        </a>
        <h1 className="lal-p-0 lal-text-sm lal-font-semibold lal-text-nav-foreground">
          {productName()}{' '}
          <span className="lal-font-normal lal-text-nav-foreground/70">v{config.version}</span>
        </h1>
      </div>
      <nav className="lal-flex lal-flex-wrap lal-gap-0.5" aria-label={__('Limit Active Logins sections', 'web357-limit-active-logins')}>
        {sections().map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => cn(
              'lal-inline-flex lal-items-center lal-gap-1.5 lal-rounded-md lal-px-3.5 lal-py-2 lal-text-sm lal-font-medium lal-no-underline lal-transition-colors',
              isActive ? 'lal-bg-nav-hover lal-text-nav-foreground' : 'lal-text-nav-foreground/70 hover:lal-bg-nav-hover/50 hover:lal-text-nav-foreground',
            )}
          >
            <Icon>{item.icon}</Icon>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="lal-ml-auto lal-flex lal-flex-wrap lal-items-center lal-gap-x-5 lal-gap-y-1">
        <SearchCommand />
        <ExternalLink href={HELP_URL} icon={<Icon><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" /></Icon>}>
          {__('Help Guides', 'web357-limit-active-logins')}
        </ExternalLink>
        <ExternalLink href={SUPPORT_URL} icon={<Icon><circle cx="12" cy="12" r="10" /><path d="m4.93 4.93 4.24 4.24" /><path d="m14.83 9.17 4.24-4.24" /><path d="m14.83 14.83 4.24 4.24" /><path d="m9.17 14.83-4.24 4.24" /><circle cx="12" cy="12" r="4" /></Icon>}>
          {__('Support', 'web357-limit-active-logins')}
        </ExternalLink>
      </div>
    </header>
  );
}

/** White strip under the top bar: "Limit Active Logins / Current screen" on the left, the screen's save button (ActionSlot) on the right. */
function Breadcrumb({ setSlot }: { setSlot: (el: HTMLElement | null) => void }) {
  const { pathname } = useLocation();
  const all = sections();
  const current = all.find((s) => pathname === s.to || pathname.startsWith(`${s.to}/`)) ?? all[0];
  const sub = current.to === '/settings' ? settingsSections().find((s) => pathname === `/settings/${s.id}`) : undefined;
  return (
    <div className="lal-flex lal-min-h-[61px] lal-flex-wrap lal-items-center lal-justify-between lal-gap-2 lal-border-b lal-bg-card lal-px-4 lal-py-3 md:lal-px-6">
      <nav aria-label={__('Breadcrumb', 'web357-limit-active-logins')} className="lal-flex lal-items-center lal-gap-2 lal-text-sm">
        <span className="lal-text-muted-foreground">{productName()}</span>
        <span className="lal-text-muted-foreground" aria-hidden="true">/</span>
        <span className={sub ? 'lal-text-muted-foreground' : 'lal-font-medium'} aria-current={sub ? undefined : 'page'}>{current.label}</span>
        {sub && (
          <>
            <span className="lal-text-muted-foreground" aria-hidden="true">/</span>
            <span className="lal-font-medium" aria-current="page">{sub.label}</span>
          </>
        )}
      </nav>
      <div ref={setSlot} className="lal-flex lal-items-center lal-gap-3 empty:lal-hidden" />
    </div>
  );
}

/** Page body: centered and capped. Settings is full-bleed: its sidebar touches the edge. */
function Main({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  if (pathname.startsWith('/settings')) {
    return (
      <main className="lal-flex lal-w-full lal-flex-1 lal-flex-col">
        {children}
      </main>
    );
  }
  return <main className="lal-mx-auto lal-w-full lal-max-w-7xl lal-p-4 md:lal-p-6">{children}</main>;
}

function Screens() {
  const { settings, error } = useSettings();
  if (error) return <Notice type="error">{error}</Notice>;
  if (!settings) return <p aria-busy="true">{__('Loading…', 'web357-limit-active-logins')}</p>;
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/settings" element={<Navigate to="/settings/general" replace />} />
      <Route path="/settings/:section" element={<SettingsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  return (
    <HashRouter>
      <SettingsProvider>
        <ActionSlot.Provider value={slot}>
          <TopNav />
          <Breadcrumb setSlot={setSlot} />
          <Main>
            <Screens />
          </Main>
        </ActionSlot.Provider>
      </SettingsProvider>
    </HashRouter>
  );
}
