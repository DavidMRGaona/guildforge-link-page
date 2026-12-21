/* eslint-disable vue/one-component-per-file -- the stand-ins for the core's calendar and site block */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VNode } from 'vue';
import { mount } from '@vue/test-utils';
import Show from '../../resources/js/pages/LinkPage/Show.vue';
import es from '../../resources/js/locales/es';
import type {
    LinkPageAppearance,
    LinkPageBlock,
    LinkPageColors,
    LinkPageEvent,
    LinkPageProps,
} from '../../resources/js/types/linkPage';

// The core's calendar loads its entries from the server: only the props it gets are checked
vi.mock('@/components/calendar/ModuleEventCalendar.vue', async () => {
    const { defineComponent, h } = await import('vue');

    return {
        default: defineComponent({
            name: 'ModuleEventCalendar',
            props: {
                initialView: { type: String, default: 'month' },
                views: { type: Array, default: () => [] },
            },
            setup(props) {
                return (): VNode =>
                    h('div', {
                        'data-testid': 'calendar',
                        'data-initial-view': props.initialView,
                        'data-views': props.views.join(','),
                    });
            },
        }),
    };
});

vi.mock('@/utils/datetime', () => ({ VENUE_TIMEZONE: 'Europe/Madrid' }));

// The core draws each site block (it loads the module's component): only what it is given is checked
vi.mock('@/components/layout/SiteBlock.vue', async () => {
    const { defineComponent, h } = await import('vue');

    return {
        default: defineComponent({
            name: 'SiteBlock',
            props: {
                block: { type: Object, required: true },
                placement: { type: String, default: 'footer' },
            },
            setup(props) {
                return (): VNode =>
                    h('div', {
                        'data-testid': 'site-block',
                        'data-key': (props.block as { key: string }).key,
                        'data-placement': props.placement,
                        'data-heading': String(
                            (props.block as { props: Record<string, unknown> }).props.heading ?? ''
                        ),
                    });
            },
        }),
    };
});

function event(overrides: Partial<LinkPageEvent> = {}): LinkPageEvent {
    return {
        id: 'event-1',
        linkId: 'event:event-1',
        title: 'Campaign night',
        url: 'https://example.test/eventos/campaign-night',
        startsAt: '2026-06-16T20:00:00+02:00',
        endsAt: '2026-06-17T01:00:00+02:00',
        location: 'Club room',
        pinned: false,
        ...overrides,
    };
}

function appearance(overrides: Partial<LinkPageAppearance> = {}): LinkPageAppearance {
    return {
        theme: 'device',
        colors: null,
        background: { type: 'solid', imageUrl: null, angle: 180 },
        buttons: { style: 'outline', shape: 'rounded' },
        font: 'var(--font-body, system-ui, sans-serif)',
        logo: { shape: 'circle', custom: false },
        ...overrides,
    };
}

function colors(overrides: Partial<LinkPageColors> = {}): LinkPageColors {
    return {
        background: '#FFFFFF',
        backgroundTo: '#F2F2F2',
        text: '#111111',
        button: '#111111',
        buttonText: '#FFFFFF',
        buttonStrong: '#000000',
        muted: '#EDEDED',
        error: '#DC2626',
        overlay: 0.6,
        ...overrides,
    };
}

function props(overrides: Partial<LinkPageProps> = {}): LinkPageProps {
    return {
        site: {
            name: 'Example guild',
            logo: { light: { url: null, isDark: false }, dark: { url: null, isDark: false } },
        },
        appearance: appearance(),
        intro: null,
        serverNow: null,
        notice: null,
        featured: null,
        links: { before: [], after: [] },
        social: { position: 'bottom', links: [] },
        events: [],
        calendar: { initialView: 'list', views: ['list', 'month'] },
        calendarFeed: {
            feedUrl: 'https://example.test/calendario.ics',
            webcalUrl: 'webcal://example.test/calendario.ics',
            googleUrl: 'https://calendar.google.com/calendar/r?cid=example',
            outlookUrl: 'https://outlook.live.com/calendar/0/addfromweb?url=example',
        },
        homeUrl: 'https://example.test',
        share: {
            url: 'https://example.test/enlaces',
            title: 'Example guild',
            text: 'Scan, play, repeat.',
        },
        stats: { endpoint: '/api/link-page/stats', enabled: false },
        blocks: [],
        legal: [],
        ...overrides,
    };
}

describe('LinkPage/Show', () => {
    it('shows the site name, its initial without a logo and the presentation text', () => {
        const wrapper = mount(Show, { props: props({ intro: 'Scan, play, repeat.' }) });

        expect(wrapper.find('h1').text()).toBe('Example guild');
        expect(wrapper.find('[data-testid="link-page-initial"]').text()).toBe('E');
        expect(wrapper.find('img').exists()).toBe(false);
        expect(wrapper.find('[data-testid="link-page-intro"]').text()).toBe('Scan, play, repeat.');
    });

    it('shows the logo when the site has one', () => {
        const logo = { url: 'https://example.test/logo.png', isDark: false };
        const wrapper = mount(Show, {
            props: props({ site: { name: 'Example guild', logo: { light: logo, dark: logo } } }),
        });

        const logos = wrapper.findAll('[data-testid="link-page-logo"]');
        expect(logos).toHaveLength(1);
        expect(logos[0]?.attributes('src')).toBe('https://example.test/logo.png');
        expect(logos[0]?.attributes('alt')).toBe('Logo de Example guild');
        expect(logos[0]?.classes()).not.toContain('dark:hidden');
        expect(wrapper.find('[data-testid="link-page-initial"]').exists()).toBe(false);
    });

    it('swaps to the dark logo with the dark theme, each on its own plate', () => {
        const wrapper = mount(Show, {
            props: props({
                site: {
                    name: 'Example guild',
                    logo: {
                        light: { url: 'https://example.test/light.png', isDark: false },
                        dark: { url: 'https://example.test/dark.png', isDark: true },
                    },
                },
            }),
        });

        const [light, dark] = wrapper.findAll('[data-testid="link-page-logo"]');
        expect(light?.attributes('src')).toBe('https://example.test/light.png');
        expect(light?.classes()).toEqual(expect.arrayContaining(['dark:hidden', 'bg-surface']));
        expect(dark?.attributes('src')).toBe('https://example.test/dark.png');
        expect(dark?.classes()).toEqual(
            expect.arrayContaining(['hidden', 'dark:block', 'bg-neutral-900'])
        );
        // The one not shown is display: none, so assistive technology reads only one
        expect(dark?.attributes('alt')).toBe('Logo de Example guild');
    });

    it('shows no notice and no featured event unless the server sends them', () => {
        const wrapper = mount(Show, { props: props() });

        expect(wrapper.find('[data-testid="link-page-notice"]').exists()).toBe(false);
        expect(wrapper.find('[data-testid="link-page-featured"]').exists()).toBe(false);
    });

    it('puts the notice at the very top, above the page content', () => {
        const wrapper = mount(Show, {
            props: props({ notice: { text: 'Closed on Saturday.', tone: 'warning', link: null } }),
        });

        const root = wrapper.get('[data-testid="link-page"]').element;
        expect(root.firstElementChild).toBe(
            wrapper.get('[data-testid="link-page-notice"]').element
        );
        expect(
            wrapper
                .get('main')
                .element.contains(wrapper.get('[data-testid="link-page-notice"]').element)
        ).toBe(false);
    });

    it('puts the featured event between the presentation and the list of events', () => {
        const wrapper = mount(Show, {
            props: props({
                serverNow: '2026-06-15T10:00:00+02:00',
                featured: {
                    id: 'event-9',
                    title: 'Big convention',
                    url: 'https://example.test/eventos/big-convention',
                    startsAt: '2026-06-20T10:00:00+02:00',
                    endsAt: '2026-06-20T20:00:00+02:00',
                    dayStartsAt: '2026-06-20T00:00:00+02:00',
                    spansDays: false,
                    location: null,
                    imagePublicId: null,
                },
            }),
        });

        const featured = wrapper.get('[data-testid="link-page-featured"]').element;
        const header = wrapper.get('header').element;
        const events = wrapper.get('#link-page-events').element;
        expect(
            header.compareDocumentPosition(featured) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
        expect(
            featured.compareDocumentPosition(events) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
    });

    it('offers a share button, first in the page for keyboards and screen readers', () => {
        const wrapper = mount(Show, { props: props() });

        const button = wrapper.get('[data-testid="link-page-share-button"]');
        expect(button.attributes('aria-label')).toBe(es.linkPage.share);
        expect(wrapper.get('main').element.firstElementChild).toBe(
            wrapper.get('[data-testid="link-page-share"]').element
        );
    });

    it('lists each event as a link to its page with its date at the venue', () => {
        const wrapper = mount(Show, {
            props: props({
                events: [
                    event({ pinned: true }),
                    event({
                        id: 'event-2',
                        linkId: 'event:event-2',
                        title: 'Skirmish',
                        location: null,
                    }),
                ],
            }),
        });

        const links = wrapper.findAll('[data-testid="link-page-event"]');
        expect(links).toHaveLength(2);
        expect(links[0]?.attributes('href')).toBe('https://example.test/eventos/campaign-night');
        expect(links[0]?.text()).toContain(es.linkPage.pinned);
        expect(links[0]?.text()).toContain('Club room');
        expect(links[0]?.find('time').attributes('datetime')).toBe('2026-06-16T20:00:00+02:00');
        expect(links[0]?.find('time').text()).toContain('20:00');
        expect(links[1]?.text()).not.toContain(es.linkPage.pinned);
        expect(wrapper.find('[data-testid="link-page-no-events"]').exists()).toBe(false);
    });

    it('says so when there are no upcoming events', () => {
        const wrapper = mount(Show, { props: props() });

        expect(wrapper.find('[data-testid="link-page-no-events"]').text()).toBe(
            es.linkPage.noEvents
        );
    });

    it('puts the subscribe button at the end of the calendar section', () => {
        const wrapper = mount(Show, { props: props() });

        const section = wrapper.get('section[aria-labelledby="link-page-calendar"]');
        const subscribe = section.get('[data-testid="link-page-subscribe"]');
        const calendar = section.get('[data-testid="calendar"]');
        expect(section.element.lastElementChild).toBe(subscribe.element);
        expect(
            calendar.element.compareDocumentPosition(subscribe.element) &
                Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
        expect(subscribe.get('[data-testid="link-page-subscribe-button"]').text()).toBe(
            es.linkPage.subscribe.button
        );
    });

    it('gives the calendar its initial view and both views', () => {
        const wrapper = mount(Show, {
            props: props({ calendar: { initialView: 'month', views: ['list', 'month'] } }),
        });

        const calendar = wrapper.find('[data-testid="calendar"]');
        expect(calendar.attributes('data-initial-view')).toBe('month');
        expect(calendar.attributes('data-views')).toBe('list,month');
    });

    it('ends with a link to the whole site', () => {
        const wrapper = mount(Show, { props: props() });

        const home = wrapper.find('footer a');
        expect(home.attributes('href')).toBe('https://example.test');
        expect(home.text()).toBe('Ir a la web de Example guild');
    });

    it('lists the published legal pages under the site link, in a navigation of their own', () => {
        const wrapper = mount(Show, {
            props: props({
                legal: [
                    {
                        linkId: 'legal:politica-de-privacidad',
                        title: 'Política de privacidad',
                        url: 'https://example.test/politica-de-privacidad',
                    },
                    {
                        linkId: 'legal:aviso-legal',
                        title: 'Aviso legal',
                        url: 'https://example.test/aviso-legal',
                    },
                ],
            }),
        });

        const nav = wrapper.find('footer nav');
        expect(nav.attributes('aria-label')).toBe('Información legal');
        const links = nav.findAll('a');
        expect(links.map((link) => link.text())).toEqual(['Política de privacidad', 'Aviso legal']);
        expect(links.map((link) => link.attributes('href'))).toEqual([
            'https://example.test/politica-de-privacidad',
            'https://example.test/aviso-legal',
        ]);
        expect(links.map((link) => link.attributes('data-link-id'))).toEqual([
            'legal:politica-de-privacidad',
            'legal:aviso-legal',
        ]);
        // Same tab, like the site link: they are pages of the same site
        expect(links.every((link) => link.attributes('target') === undefined)).toBe(true);

        const footerLinks = wrapper.findAll('footer a');
        expect(footerLinks[0]?.attributes('data-link-id')).toBe('home');
    });

    it('draws no legal navigation when no legal page is published', () => {
        const wrapper = mount(Show, { props: props() });

        expect(wrapper.find('footer nav').exists()).toBe(false);
    });
});

function block(overrides: Partial<LinkPageBlock> = {}, heading = 'Subscribe'): LinkPageBlock {
    return {
        title: null,
        label: 'Newsletter',
        position: 'before_calendar',
        block: {
            key: 'example-module.subscribe',
            module: 'example-module',
            component: 'components/SubscribeBlock.vue',
            props: { heading },
        },
        ...overrides,
    };
}

function link(linkId: string): LinkPageProps['links']['after'][number] {
    return {
        linkId,
        title: 'Discord',
        url: 'https://example.test/discord',
        description: null,
        icon: null,
        featured: false,
        external: true,
    };
}

describe('LinkPage/Show site blocks', () => {
    it('draws no block section when the server sends none', () => {
        const wrapper = mount(Show, { props: props() });

        expect(wrapper.find('[data-testid="link-page-block"]').exists()).toBe(false);
        expect(wrapper.find('[data-testid="site-block"]').exists()).toBe(false);
    });

    it('draws each block in order for the link page placement', () => {
        const wrapper = mount(Show, {
            props: props({ blocks: [block({}, 'First'), block({}, 'Second')] }),
        });

        const drawn = wrapper.findAll('[data-testid="site-block"]');
        expect(drawn.map((item) => item.attributes('data-heading'))).toEqual(['First', 'Second']);
        expect(drawn.every((item) => item.attributes('data-placement') === 'link_page')).toBe(true);
    });

    it('puts the blocks after the links that follow the events and before the calendar', () => {
        const wrapper = mount(Show, {
            props: props({
                links: { before: [], after: [link('link:after')] },
                blocks: [block()],
            }),
        });

        const after = wrapper.get('[data-testid="link-page-links-after"]').element;
        const section = wrapper.get('[data-testid="link-page-block"]').element;
        const calendar = wrapper.get('section[aria-labelledby="link-page-calendar"]').element;
        expect(
            after.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
        expect(
            section.compareDocumentPosition(calendar) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
    });

    it('puts the blocks placed after the calendar between it and the social links below', () => {
        const wrapper = mount(Show, {
            props: props({
                social: {
                    position: 'bottom',
                    links: [
                        {
                            linkId: 'social:discord',
                            network: 'discord',
                            label: 'Discord',
                            url: 'https://example.test/discord',
                            icon: 'discord',
                            external: true,
                        },
                    ],
                },
                blocks: [block({ position: 'after_calendar' }, 'Last'), block({}, 'Before')],
            }),
        });

        const calendar = wrapper.get('section[aria-labelledby="link-page-calendar"]').element;
        const social = wrapper.get('[data-testid="link-page-social"]').element;
        const sections = wrapper.findAll('[data-testid="link-page-block"]');
        expect(
            sections.map((item) =>
                item.get('[data-testid="site-block"]').attributes('data-heading')
            )
        ).toEqual(['Before', 'Last']);
        const [before, last] = sections.map((item) => item.element);
        expect(
            before!.compareDocumentPosition(calendar) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
        expect(
            calendar.compareDocumentPosition(last!) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
        expect(
            last!.compareDocumentPosition(social) & Node.DOCUMENT_POSITION_FOLLOWING
        ).toBeTruthy();
    });

    it('keeps the order of the blocks inside each group and their ids unique', () => {
        const wrapper = mount(Show, {
            props: props({
                blocks: [
                    block({ title: 'One', position: 'after_calendar' }),
                    block({ title: 'Two' }),
                    block({ title: 'Three', position: 'after_calendar' }),
                ],
            }),
        });

        const headings = wrapper.findAll('[data-testid="link-page-block"] h2');
        expect(headings.map((item) => item.text())).toEqual(['Two', 'One', 'Three']);
        const ids = headings.map((item) => item.attributes('id'));
        expect(new Set(ids).size).toBe(3);
    });

    it('names a block section by its title, or by the block when it has none', () => {
        const wrapper = mount(Show, {
            props: props({ blocks: [block({ title: 'Our newsletter' }), block()] }),
        });

        const [titled, untitled] = wrapper.findAll('[data-testid="link-page-block"]');
        const heading = titled?.get('h2');
        expect(heading?.text()).toBe('Our newsletter');
        expect(titled?.attributes('aria-labelledby')).toBe(heading?.attributes('id'));
        expect(titled?.attributes('aria-label')).toBeUndefined();

        expect(untitled?.find('h2').exists()).toBe(false);
        expect(untitled?.attributes('aria-label')).toBe('Newsletter');
        expect(untitled?.attributes('aria-labelledby')).toBeUndefined();
    });

    it('draws each block inside a card of the page', () => {
        const wrapper = mount(Show, { props: props({ blocks: [block()] }) });

        const card = wrapper.get('[data-testid="link-page-block"] .link-page-block__card');
        expect(card.find('[data-testid="site-block"]').exists()).toBe(true);
    });
});

describe('LinkPage/Show appearance', () => {
    afterEach(() => {
        document.documentElement.classList.remove('dark');
    });

    it('keeps the site colours by default: no colour variables, bordered buttons', () => {
        const wrapper = mount(Show, { props: props({ events: [event()] }) });
        const root = wrapper.find('[data-testid="link-page"]');

        expect(root.classes()).toEqual(
            expect.arrayContaining([
                'link-page',
                'link-page--buttons-outline',
                'link-page--shape-rounded',
                'link-page--background-solid',
            ])
        );
        expect(root.classes()).not.toContain('link-page--custom');
        expect(root.attributes('style')).not.toContain('--lp-light-bg');
        expect(root.attributes('style')).toContain('--lp-font: var(--font-body');
        expect(wrapper.find('[data-testid="link-page-event"]').classes()).toContain(
            'link-page-button'
        );
    });

    it('turns both colour sets into variables and marks the page as custom', () => {
        const wrapper = mount(Show, {
            props: props({
                appearance: appearance({
                    colors: {
                        light: colors(),
                        dark: colors({ background: '#0A0A0A', text: '#F5F5F5', overlay: 0.4 }),
                    },
                    background: { type: 'gradient', imageUrl: null, angle: 135 },
                    buttons: { style: 'shadow', shape: 'pill' },
                }),
            }),
        });
        const root = wrapper.find('[data-testid="link-page"]');
        const style = root.attributes('style') ?? '';

        expect(root.classes()).toEqual(
            expect.arrayContaining([
                'link-page--custom',
                'link-page--buttons-shadow',
                'link-page--shape-pill',
                'link-page--background-gradient',
            ])
        );
        expect(style).toContain('--lp-light-bg: #FFFFFF');
        expect(style).toContain('--lp-light-button-strong: #000000');
        expect(style).toContain('--lp-light-muted: #EDEDED');
        expect(style).toContain('--lp-light-error: #DC2626');
        expect(style).toContain('--lp-dark-bg: #0A0A0A');
        expect(style).toContain('--lp-dark-text: #F5F5F5');
        expect(style).toContain('--lp-dark-overlay: 0.4');
        expect(style).toContain('--lp-angle: 135deg');
    });

    it('paints a background image under an overlay, hidden from assistive technology', () => {
        const wrapper = mount(Show, {
            props: props({
                appearance: appearance({
                    colors: { light: colors(), dark: colors() },
                    background: {
                        type: 'image',
                        imageUrl: 'https://example.test/back.jpg',
                        angle: 180,
                    },
                }),
            }),
        });

        const background = wrapper.find('[data-testid="link-page-background"]');
        expect(background.attributes('src')).toBe('https://example.test/back.jpg');
        expect(background.attributes('alt')).toBe('');
        expect(wrapper.find('.link-page__overlay').attributes('aria-hidden')).toBe('true');
    });

    it('fills its own logo in the chosen shape, without the site plate', () => {
        const wrapper = mount(Show, {
            props: props({
                site: {
                    name: 'Example guild',
                    logo: {
                        light: { url: 'https://example.test/own.png', isDark: false },
                        dark: { url: 'https://example.test/own.png', isDark: false },
                    },
                },
                appearance: appearance({ logo: { shape: 'rounded', custom: true } }),
            }),
        });

        const logo = wrapper.find('[data-testid="link-page-logo"]');
        expect(logo.classes()).toEqual(expect.arrayContaining(['rounded-2xl', 'object-cover']));
        expect(logo.classes()).not.toContain('bg-surface');
    });

    it("offers only the public feed, with nothing of the person's own next to it", () => {
        const wrapper = mount(Show, { props: props() });

        const actions = wrapper.get('[data-testid="link-page-subscribe-actions"]');
        expect(actions.element.children).toHaveLength(1);
        expect(actions.element.children[0]?.getAttribute('data-testid')).toBe(
            'link-page-subscribe-button'
        );
        expect(wrapper.find('[data-testid="link-page-my-calendar"]').exists()).toBe(false);
        expect(wrapper.html()).not.toContain('/calendario/personal/');
    });

    it('forces the chosen theme on the document and gives the previous one back', () => {
        document.documentElement.classList.add('dark');

        const light = mount(Show, { props: props({ appearance: appearance({ theme: 'light' }) }) });
        expect(document.documentElement.classList.contains('dark')).toBe(false);
        light.unmount();
        expect(document.documentElement.classList.contains('dark')).toBe(true);

        document.documentElement.classList.remove('dark');
        const dark = mount(Show, { props: props({ appearance: appearance({ theme: 'dark' }) }) });
        expect(document.documentElement.classList.contains('dark')).toBe(true);
        dark.unmount();
        expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('leaves the document theme alone when it follows the device', () => {
        document.documentElement.classList.add('dark');

        mount(Show, { props: props() });

        expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
});
