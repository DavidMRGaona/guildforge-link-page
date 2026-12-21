import { onBeforeUnmount, onMounted } from 'vue';
import { trackUsage } from '@/utils/analytics';
import type { LinkPageStats } from '../types/linkPage';

/** The wrapper of the core calendar: its entries carry no id, so they count by address. */
const CALENDAR_SELECTOR = '.link-page__calendar a[href]';

/** A second click on the same thing this soon is the same click (a double tap). */
export const REPEAT_MS = 2000;

type Beacon =
    { type: 'visit' } | { type: 'click'; id: string; url?: string; position?: string | undefined };

/** What `link-page.link.clicked` may say about a click: the kinds and places it declares. */
const TARGETS = ['link', 'social', 'event', 'featured', 'calendar', 'home', 'notice', 'legal'];
const POSITIONS = ['before', 'after', 'top', 'bottom'];

/**
 * The usage event of a click (analytics): only the kind of thing (the prefix of its id) and the
 * place it sits in, never the id behind the prefix nor an address. The browser may navigate
 * away right after, and the core's tracker queues each event behind earlier ones, so a click soon
 * after load may be lost (DavidMRGaona/GuildForge#990).
 */
function trackClick(beacon: Beacon & { type: 'click' }): void {
    try {
        reportClick(beacon);
    } catch {
        // Usage analytics never gets in the way of the page
    }
}

function reportClick(beacon: Beacon & { type: 'click' }): void {
    const target = beacon.id.split(':', 1)[0] ?? '';
    if (!TARGETS.includes(target)) {
        return;
    }

    const position = beacon.position ?? '';
    trackUsage('link-page.link.clicked', {
        target,
        position: POSITIONS.includes(position) ? position : 'na',
    });
}

interface NavigatorWithWebdriver {
    webdriver?: boolean;
}

interface DocumentWithPrerendering {
    prerendering?: boolean;
}

/**
 * Anonymous counts of /enlaces: one visit per load of the page (reloads and back or forward
 * steps left out, nothing stored in the browser to know it) and the clicks on whatever has a
 * `data-link-id` or is an entry of the calendar. The links themselves never wait for this
 * and never go through the site: a beacon that fails changes nothing for the person.
 */
export function useLinkPageStats(stats: LinkPageStats): void {
    const lastSent = new Map<string, number>();

    const send = (beacon: Beacon): void => {
        try {
            const body = new URLSearchParams({ type: beacon.type });
            if (beacon.type === 'click') {
                body.set('id', beacon.id);
                if (beacon.url !== undefined) {
                    body.set('url', beacon.url);
                }
            }
            if (typeof navigator.sendBeacon === 'function') {
                navigator.sendBeacon(stats.endpoint, body);
                return;
            }
            void fetch(stats.endpoint, {
                method: 'POST',
                body,
                keepalive: true,
                credentials: 'omit',
            }).catch(() => undefined);
        } catch {
            // Counting never gets in the way of the page
        }
    };

    const countVisit = (): void => {
        const [navigation] = performance.getEntriesByType?.('navigation') ?? [];
        const type = (navigation as PerformanceNavigationTiming | undefined)?.type;
        if (type === 'reload' || type === 'back_forward') {
            return;
        }
        send({ type: 'visit' });
    };

    const beaconFor = (target: EventTarget | null): Beacon | null => {
        if (!(target instanceof Element)) {
            return null;
        }

        const marked = target.closest<HTMLElement>('[data-link-id]');
        if (marked?.dataset.linkId) {
            return {
                type: 'click',
                id: marked.dataset.linkId,
                position: marked.dataset.linkPosition,
            };
        }

        const entry = target.closest<HTMLAnchorElement>(CALENDAR_SELECTOR);
        if (entry?.href) {
            return { type: 'click', id: 'calendar', url: entry.href };
        }

        return null;
    };

    const countClick = (event: MouseEvent): void => {
        // Primary click (also Enter on a link) and the middle button; never the context menu
        if (event.button !== 0 && event.button !== 1) {
            return;
        }

        const beacon = beaconFor(event.target);
        if (beacon === null || beacon.type !== 'click') {
            return;
        }

        const key = `${beacon.id} ${beacon.url ?? ''}`;
        const now = Date.now();
        const last = lastSent.get(key);
        if (last !== undefined && now - last < REPEAT_MS) {
            return;
        }
        lastSent.set(key, now);
        // The module's own count first: analytics can never cost it
        send(beacon);
        trackClick(beacon);
    };

    onMounted(() => {
        // Automated browsers (tests, audits) say so; people with panel access are not counted
        if (!stats.enabled || (navigator as NavigatorWithWebdriver).webdriver === true) {
            return;
        }

        // A page the browser prepares in advance only counts once the person opens it
        if ((document as DocumentWithPrerendering).prerendering === true) {
            document.addEventListener('prerenderingchange', countVisit, { once: true });
        } else {
            countVisit();
        }

        // Capture: the calendar handles its own clicks and the page may leave right after
        document.addEventListener('click', countClick, true);
        document.addEventListener('auxclick', countClick, true);
    });

    onBeforeUnmount(() => {
        document.removeEventListener('prerenderingchange', countVisit);
        document.removeEventListener('click', countClick, true);
        document.removeEventListener('auxclick', countClick, true);
    });
}
