<?php

/* ======================================================
 # Web357 Limit Active Logins for WordPress - v1.0.0 (free version)
 # -------------------------------------------------------
 # Author: Web357
 # Copyright © 2014-2026 Web357. All rights reserved.
 # License: GNU/GPLv3, http://www.gnu.org/licenses/gpl-3.0.html
 # Website: https://www.web357.com/limit-active-logins-wordpress-plugin
 # Demo: 
 # Support: https://www.web357.com/support
 # Last modified: Wednesday 02 December 2026, 09:51:53 AM
 ========================================================= */

declare(strict_types=1);

namespace Web357\WP\LimitActiveLogins\Services;

defined('ABSPATH') || exit;

use Closure;
use WP_Session_Tokens;

/**
 * Verifier-level access to a user's WordPress sessions, through whatever session token
 * manager is active (user meta by default, or a Redis/Memcached one via `session_token_manager`).
 *
 * All session reads/writes of the plugin go through this class.
 */
final class SessionStore
{
    public const NOTICE_TRANSIENT_PREFIX = 'web357_lal_ended_';
    private const NOTICE_MAX_TTL = 14 * DAY_IN_SECONDS;

    private int $userId;

    private WP_Session_Tokens $manager;

    /** Calls a protected method on the manager. */
    private Closure $call;

    private function __construct(int $userId)
    {
        $this->userId = $userId;
        $this->manager = WP_Session_Tokens::get_instance($userId);
        // ponytail: reaches the protected get_sessions()/update_session() through Closure::bind because the
        // public API has no verifier-level access. Both are abstract in core since 4.0; if core ever renames
        // them, supported() turns false and we fall back to destroy_all() (see end()).
        $this->call = Closure::bind(function (string $method, ...$args) {
            return $this->$method(...$args);
        }, $this->manager, get_class($this->manager));
    }

    public static function forUser(int $userId): self
    {
        return new self($userId);
    }

    public static function verifier(string $token): string
    {
        return hash('sha256', $token);
    }

    public function userId(): int
    {
        return $this->userId;
    }

    /**
     * Unexpired sessions keyed by verifier.
     *
     * @return array<string, array>
     */
    public function all(): array
    {
        if (!$this->supported()) {
            return [];
        }
        $sessions = ($this->call)('get_sessions');
        $now = time();
        return array_filter(is_array($sessions) ? $sessions : [], static function ($session) use ($now) {
            return is_array($session) && isset($session['expiration']) && $session['expiration'] >= $now;
        });
    }

    public function count(): int
    {
        return $this->supported() ? count($this->all()) : count($this->manager->get_all());
    }

    public function get(string $verifier): ?array
    {
        return $this->all()[$verifier] ?? null;
    }

    public function update(string $verifier, array $session): void
    {
        if ($this->supported()) {
            ($this->call)('update_session', $verifier, $session);
        }
    }

    /**
     * End one session. Records why, so the device gets told on its next request, and fires
     * `web357_lal_session_ended`.
     */
    public function end(string $verifier, string $reason): void
    {
        $session = $this->get($verifier);
        if ($session === null) {
            return;
        }
        if (!$this->supported()) {
            $this->manager->destroy_all();
            return;
        }
        ($this->call)('update_session', $verifier, null);
        $this->recordEnded($verifier, $session, $reason);
        ActiveUserIndex::removeIfNoSessions($this->userId);
    }

    /**
     * End every session except $keepVerifier (null ends all).
     *
     * @return int Number of sessions ended.
     */
    public function endAllExcept(?string $keepVerifier, string $reason): int
    {
        $ended = 0;
        foreach (array_keys($this->all()) as $verifier) {
            if ($verifier !== $keepVerifier) {
                $this->end($verifier, $reason);
                $ended++;
            }
        }
        return $ended;
    }

    /**
     * Sessions sorted newest login first.
     *
     * @return array<string, array>
     */
    public function newestFirst(): array
    {
        $sessions = $this->all();
        uasort($sessions, static fn($a, $b) => ($b['login'] ?? 0) <=> ($a['login'] ?? 0));
        return $sessions;
    }

    public static function lastSeen(array $session): int
    {
        return (int) ($session['last_seen'] ?? $session['login'] ?? 0);
    }

    /**
     * Reason recorded when the plugin ended the session with this token, consumed on read.
     */
    public static function takeEndedReason(string $token): ?string
    {
        $key = self::NOTICE_TRANSIENT_PREFIX . self::verifier($token);
        $reason = get_transient($key);
        if ($reason === false) {
            return null;
        }
        delete_transient($key);
        return (string) $reason;
    }

    private function recordEnded(string $verifier, array $session, string $reason): void
    {
        $ttl = min(max((int) $session['expiration'] - time(), 60), self::NOTICE_MAX_TTL);
        set_transient(self::NOTICE_TRANSIENT_PREFIX . $verifier, $reason, $ttl);
        do_action('web357_lal_session_ended', $this->userId, $reason, $session);
    }

    private function supported(): bool
    {
        return method_exists($this->manager, 'get_sessions') && method_exists($this->manager, 'update_session');
    }
}
