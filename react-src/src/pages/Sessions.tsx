import { __, sprintf } from '@wordpress/i18n';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Button, Card, cn, Notice, formatTime, inputCls, relativeTime, selectCls, tableCls, tableWrapCls, tdCls, thCls } from '../components/ui';
import { api, ApiError } from '../lib/api';
import { config } from '../lib/config';
import { useSettings } from '../lib/settings';
import { SessionList, SessionRow } from '../lib/types';

const PER_PAGE = 20;

export default function SessionsCard() {
  const { meta } = useSettings();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [orderby, setOrderby] = useState<'last_seen' | 'login'>('last_seen');
  const [page, setPage] = useState(1);
  const [list, setList] = useState<SessionList | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api.listSessions({ search: query, role, orderby, order: 'desc', page, per_page: PER_PAGE })
      .then(({ data }) => setList(data))
      .catch((e: Error) => setStatus({ type: 'error', text: e.message }))
      .finally(() => setLoading(false));
  }, [query, role, orderby, page]);

  useEffect(load, [load]);

  const run = async (action: () => Promise<{ message: string }>) => {
    setStatus(null);
    try {
      const { message } = await action();
      setStatus({ type: 'success', text: message });
      load();
    } catch (e) {
      setStatus({ type: 'error', text: e instanceof ApiError ? e.message : String(e) });
    }
  };

  const endSession = (row: SessionRow) => {
    if (row.is_current && !window.confirm(__('This is the session you are using right now. You will be logged out. Continue?', 'web357-limit-active-logins'))) {
      return;
    }
    run(() => api.endSession(row.user_id, row.id)).then(() => {
      if (row.is_current) window.location.reload();
    });
  };

  const endUser = (identifier: string, label: string) => {
    /* translators: %s: username */
    if (window.confirm(sprintf(__('Log out every session of %s? Your current session is kept.', 'web357-limit-active-logins'), label))) {
      run(() => api.endUser(identifier));
    }
  };

  const endAll = () => {
    if (window.confirm(__('Log out every user on the site? You stay logged in.', 'web357-limit-active-logins'))) {
      run(() => api.endAll());
    }
  };

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(search.trim());
  };

  const pages = list ? Math.max(1, Math.ceil(list.total / PER_PAGE)) : 1;

  return (
    <>
      {status && <Notice type={status.type} onDismiss={() => setStatus(null)}>{status.text}</Notice>}

      <Card
        id="sessions"
        title={__('Active sessions', 'web357-limit-active-logins')}
        description={list && sprintf(
          /* translators: 1: number of sessions, 2: number of users */
          __('%1$d sessions from %2$d users.', 'web357-limit-active-logins'),
          list.total,
          list.users,
        )}
        actions={<Button variant="danger" onClick={endAll}>{__('Log out all users', 'web357-limit-active-logins')}</Button>}
      >
        <div className="lal-mb-4 lal-flex lal-flex-wrap lal-items-center lal-gap-3">
          <form onSubmit={onSearch} className="lal-flex lal-gap-2" role="search">
            <label htmlFor="lal-session-search" className="screen-reader-text">{__('Search by user ID, username or email', 'web357-limit-active-logins')}</label>
            <input id="lal-session-search" type="search" className={cn(inputCls, 'lal-w-72')} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={__('User ID, username or email', 'web357-limit-active-logins')} />
            <Button type="submit">{__('Search', 'web357-limit-active-logins')}</Button>
          </form>
          <div>
            <label htmlFor="lal-session-role" className="screen-reader-text">{__('Filter by role', 'web357-limit-active-logins')}</label>
            <select id="lal-session-role" className={selectCls} value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
              <option value="">{__('All roles', 'web357-limit-active-logins')}</option>
              {meta?.roles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="lal-session-order" className="screen-reader-text">{__('Sort by', 'web357-limit-active-logins')}</label>
            <select id="lal-session-order" className={selectCls} value={orderby} onChange={(e) => setOrderby(e.target.value as 'last_seen' | 'login')}>
              <option value="last_seen">{__('Most recently active', 'web357-limit-active-logins')}</option>
              <option value="login">{__('Most recent login', 'web357-limit-active-logins')}</option>
            </select>
          </div>
        </div>

        <div className={tableWrapCls}>
          <table className={tableCls} aria-busy={loading}>
            <thead>
              <tr>
                <th scope="col" className={thCls}>{__('User', 'web357-limit-active-logins')}</th>
                <th scope="col" className={thCls}>{__('Device', 'web357-limit-active-logins')}</th>
                <th scope="col" className={thCls}>{__('IP address', 'web357-limit-active-logins')}</th>
                <th scope="col" className={thCls}>{__('Logged in', 'web357-limit-active-logins')}</th>
                <th scope="col" className={thCls}>{__('Last active', 'web357-limit-active-logins')}</th>
                <th scope="col" className={thCls}><span className="screen-reader-text">{__('Actions', 'web357-limit-active-logins')}</span></th>
              </tr>
            </thead>
            <tbody>
              {list?.items.length === 0 && (
                <tr><td className={tdCls} colSpan={6}>{__('No active sessions found.', 'web357-limit-active-logins')}</td></tr>
              )}
              {list?.items.map((row) => (
                <tr key={row.id} data-session-id={row.id}>
                  <td className={tdCls}>
                    <div className="lal-flex lal-items-center lal-gap-2">
                      <img src={row.avatar} alt="" width={32} height={32} className="lal-rounded-full" />
                      <div>
                        <a className="lal-text-primary lal-no-underline hover:lal-underline" href={`${config.profileUrl}?user_id=${row.user_id}`}><strong>{row.user_login}</strong></a>
                        {row.is_current && <span className="lal-ml-1 lal-text-xs lal-text-success">({__('you, this session', 'web357-limit-active-logins')})</span>}
                        <div className="lal-text-xs lal-text-muted-foreground">{row.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className={tdCls}>{row.device} · {row.browser} · {row.os}</td>
                  <td className={tdCls}><code>{row.ip}</code></td>
                  <td className={tdCls}>{formatTime(row.login)}</td>
                  <td className={tdCls} title={formatTime(row.last_seen)}>{sprintf(
                    /* translators: %s: time span such as 5m or 2h */
                    __('%s ago', 'web357-limit-active-logins'),
                    relativeTime(row.last_seen),
                  )}</td>
                  <td className={cn(tdCls, 'lal-whitespace-nowrap')}>
                    <Button onClick={() => endSession(row)}>{__('Log out', 'web357-limit-active-logins')}</Button>{' '}
                    <Button variant="link" onClick={() => endUser(String(row.user_id), row.user_login)}>{__('All of this user', 'web357-limit-active-logins')}</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {pages > 1 && (
          <nav className="lal-mt-4 lal-flex lal-items-center lal-gap-3 lal-text-sm" aria-label={__('Pagination', 'web357-limit-active-logins')}>
            <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>‹ {__('Previous', 'web357-limit-active-logins')}</Button>
            <span>{sprintf(
              /* translators: 1: current page, 2: total pages */
              __('Page %1$d of %2$d', 'web357-limit-active-logins'),
              page,
              pages,
            )}</span>
            <Button disabled={page >= pages} onClick={() => setPage(page + 1)}>{__('Next', 'web357-limit-active-logins')} ›</Button>
          </nav>
        )}
      </Card>

    </>
  );
}
