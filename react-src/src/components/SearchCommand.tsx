import { __ } from '@wordpress/i18n';
import { KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, cn, inputCls } from './ui';

interface Entry {
  label: string;
  /** Route, optionally with `#card-id` (see Card). */
  path: string;
  group: string;
  keywords?: string;
}

/** Everything searchable: screens and the settings / cards inside them. Built lazily so labels are translated. */
function buildEntries(): Entry[] {
  const dashboard = __('Dashboard', 'web357-limit-active-logins');
  const settings = __('Settings', 'web357-limit-active-logins');
  return [
    { group: dashboard, path: '/', label: __('Current behaviour', 'web357-limit-active-logins'), keywords: 'overview summary limit mode administrators' },
    { group: dashboard, path: '/#sessions', label: __('Active sessions', 'web357-limit-active-logins'), keywords: 'users devices logged in log out search role ip browser' },
    { group: settings, path: '/settings/general#limit', label: __('Maximum active logins', 'web357-limit-active-logins'), keywords: 'limit devices simultaneous login mode block allow logout all idle exempt administrators' },
    { group: settings, path: '/settings/general#uninstall', label: __('Keep data when the plugin is deleted', 'web357-limit-active-logins'), keywords: 'uninstall remove delete data' },
    { group: settings, path: '/settings/ip#ip', label: __('Visitor IP address', 'web357-limit-active-logins'), keywords: 'cloudflare proxy load balancer trusted forwarded remote addr' },
  ];
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** ⌘K / Ctrl+K command palette on a native <dialog>: type to filter, ↑ ↓ to move, Enter to go, Esc to close. */
export function SearchCommand() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const entries = useMemo(buildEntries, []);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = entries.filter((e) => {
    const haystack = `${e.label} ${e.group} ${e.keywords ?? ''}`.toLowerCase();
    return words.every((w) => haystack.includes(w));
  });

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      setQuery('');
      setActive(0);
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    document.getElementById(`lal-search-option-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (entry: Entry | undefined) => {
    if (!entry) return;
    setOpen(false);
    navigate(entry.path);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lal-inline-flex lal-cursor-pointer lal-items-center lal-gap-1.5 lal-bg-transparent lal-p-0 lal-text-sm lal-text-nav-foreground/70 lal-transition-colors hover:lal-text-nav-foreground"
        title={__('Search settings and screens', 'web357-limit-active-logins')}
      >
        <Icon><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></Icon>
        {__('Search', 'web357-limit-active-logins')}
        <kbd className="lal-hidden lal-h-5 lal-items-center lal-rounded lal-border lal-border-nav-foreground/20 lal-bg-nav-foreground/10 lal-px-1.5 lal-font-mono lal-text-[10px] lal-font-medium lal-text-nav-foreground/70 md:lal-inline-flex">
          {isMac ? '⌘K' : 'Ctrl K'}
        </kbd>
      </button>

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
        aria-label={__('Search', 'web357-limit-active-logins')}
        className="lal-mx-auto lal-mb-auto lal-mt-[12vh] lal-w-[min(560px,92vw)] lal-overflow-hidden lal-rounded-lg lal-bg-card lal-p-0 lal-text-foreground lal-shadow-xl"
      >
        {/* Rendered only while open: a closed palette must not leave a hidden copy of every label in the page. */}
        {open && (
          <>
            <input
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls="lal-search-list"
              aria-activedescendant={results.length ? `lal-search-option-${active}` : undefined}
              aria-label={__('Search settings and screens', 'web357-limit-active-logins')}
              placeholder={__('Search settings and screens…', 'web357-limit-active-logins')}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setActive(0); }}
              onKeyDown={onKeyDown}
              className={cn(inputCls, 'lal-h-12 lal-w-full lal-rounded-none lal-border-0 lal-border-b lal-px-4')}
            />
            <ul id="lal-search-list" role="listbox" className="lal-m-0 lal-max-h-80 lal-list-none lal-overflow-y-auto lal-p-1">
              {results.length === 0 && (
                <li className="lal-px-3 lal-py-6 lal-text-center lal-text-sm lal-text-muted-foreground">{__('No results found.', 'web357-limit-active-logins')}</li>
              )}
              {results.map((entry, i) => (
                <li
                  key={entry.label + entry.path}
                  id={`lal-search-option-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseMove={() => setActive(i)}
                  onClick={() => go(entry)}
                  className={cn('lal-m-0 lal-flex lal-cursor-pointer lal-items-center lal-justify-between lal-gap-4 lal-rounded-md lal-px-3 lal-py-2 lal-text-sm', i === active && 'lal-bg-accent lal-text-accent-foreground')}
                >
                  <span>{entry.label}</span>
                  <span className={cn('lal-text-xs', i === active ? 'lal-text-accent-foreground/80' : 'lal-text-muted-foreground')}>{entry.group}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </dialog>
    </>
  );
}
