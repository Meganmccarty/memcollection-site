/** @jest-environment jsdom */
import { expect } from '@jest/globals';
import { MobileMenu, MobileMenuConfig } from './mobileMenu';
import * as trapFocusModule from '../utilities/trapFocus';

jest.mock('../utilities/trapFocus');

describe('MobileMenu', () => {
    let mobileMenu: MobileMenu;
    let mockNavContainer: HTMLElement;
    let mockNavigation: HTMLElement;
    let mockMenu: HTMLElement;
    let mockOverlay: HTMLElement;
    let mockOpenBtn: HTMLElement;
    let mockCloseBtn: HTMLElement;
    let mockColorModeBtn: HTMLElement;
    let mockHomeLink: HTMLElement;
    let mockMediaQuery: MediaQueryList;
    let mockMediaQueryListeners: ((e: MediaQueryListEvent) => void)[] = [];

    const createConfig = (): MobileMenuConfig => ({
        menuId: 'menu',
        overlayId: 'overlay',
        openBtnId: 'open-menu',
        closeBtnId: 'close-menu',
        navigationId: 'navigation',
        navContainerId: 'nav-container',
        colorModeBtnSelector: '#color-mode',
        homeLinkId: 'home-link',
    });

    const setMediaQueryMatches = (matches: boolean) => {
        (mockMediaQuery as any).matches = matches;
    };

    const triggerMediaQueryChange = (matches: boolean) => {
        setMediaQueryMatches(matches);
        const event = new Event('change') as unknown as MediaQueryListEvent;
        (event as any).matches = matches;
        mockMediaQueryListeners.forEach((listener) => listener(event));
    };

    beforeEach(() => {
        // Create the proper nested structure matching real HTML
        mockNavContainer = document.createElement('div');
        mockNavContainer.id = 'nav-container';

        mockNavigation = document.createElement('nav');
        mockNavigation.id = 'navigation';

        mockOpenBtn = document.createElement('button');
        mockOpenBtn.id = 'open-menu';

        mockHomeLink = document.createElement('a');
        mockHomeLink.id = 'home-link';

        mockMenu = document.createElement('ul');
        mockMenu.id = 'menu';

        mockCloseBtn = document.createElement('button');
        mockCloseBtn.id = 'close-menu';

        mockOverlay = document.createElement('div');
        mockOverlay.id = 'overlay';

        mockColorModeBtn = document.createElement('button');
        mockColorModeBtn.id = 'color-mode';

        // Build proper structure
        // nav-container contains navigation and color-mode button
        mockNavContainer.appendChild(mockNavigation);
        mockNavContainer.appendChild(mockColorModeBtn);

        // navigation initially contains open-menu, home-link, and menu
        mockNavigation.appendChild(mockOpenBtn);
        mockNavigation.appendChild(mockHomeLink);
        mockNavigation.appendChild(mockMenu);
        mockMenu.appendChild(mockCloseBtn);

        // Add to document
        document.body.appendChild(mockOverlay);
        document.body.appendChild(mockNavContainer);

        // Mock matchMedia
        mockMediaQueryListeners = [];
        const mediaQueryMock: any = {
            media: '(max-width: 699px)',
            onchange: null,
            addEventListener: jest.fn().mockImplementation((event, callback) => {
                if (event === 'change') {
                    mockMediaQueryListeners.push(callback);
                }
            }),
            removeEventListener: jest.fn(),
            addListener: jest.fn(),
            removeListener: jest.fn(),
            dispatchEvent: jest.fn(),
        };

        // Make matches a writable property
        Object.defineProperty(mediaQueryMock, 'matches', {
            writable: true,
            configurable: true,
            value: false,
        });

        mockMediaQuery = mediaQueryMock;

        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: jest.fn().mockImplementation((query) => {
                if (query === '(max-width: 699px)') {
                    return mockMediaQuery;
                }
                return {
                    matches: false,
                    media: query,
                    addEventListener: jest.fn(),
                    removeEventListener: jest.fn(),
                } as any;
            }),
        });
    });

    afterEach(() => {
        // Clean up - remove elements if they're in the document
        try {
            if (mockOverlay && document.body.contains(mockOverlay)) {
                document.body.removeChild(mockOverlay);
            }
            if (mockNavContainer && document.body.contains(mockNavContainer)) {
                document.body.removeChild(mockNavContainer);
            }
        } catch (e) {
            // Ignore errors during cleanup
        }

        mockMediaQueryListeners = [];
    });

    describe('isOpen', () => {
        beforeEach(() => {
            setMediaQueryMatches(false); // Desktop
            mobileMenu = new MobileMenu(createConfig());
        });

        it('returns true when menu has show class', () => {
            mockMenu.classList.add('show');

            expect(mobileMenu.isOpen()).toBe(true);
        });

        it('returns false when menu does not have show class', () => {
            mockMenu.classList.remove('show');

            expect(mobileMenu.isOpen()).toBe(false);
        });

        it('toggles correctly after open and close', () => {
            expect(mobileMenu.isOpen()).toBe(false);

            const openEvent = new MouseEvent('click', { detail: 1 });
            mockOpenBtn.dispatchEvent(openEvent);
            expect(mobileMenu.isOpen()).toBe(true);

            const closeEvent = new MouseEvent('click', { detail: 1 });
            mockCloseBtn.dispatchEvent(closeEvent);
            expect(mobileMenu.isOpen()).toBe(false);
        });
    });

    describe('initialization', () => {
        it('initializes with correct config', () => {
            const config = createConfig();
            mobileMenu = new MobileMenu(config);

            expect(mobileMenu).toBeInstanceOf(MobileMenu);
        });

        it('initializes with menu closed', () => {
            mobileMenu = new MobileMenu(createConfig());

            expect(mobileMenu.isOpen()).toBe(false);
        });
    });

    describe('opening/closing menu', () => {
        beforeEach(() => {
            jest.clearAllMocks();
            mobileMenu = new MobileMenu(createConfig());
        });

        it('opens menu when open button is clicked', () => {
            const clickEvent = new MouseEvent('click', { detail: 1 });
            mockOpenBtn.dispatchEvent(clickEvent);

            expect(mobileMenu.isOpen()).toBe(true);
            expect(mockMenu.classList.contains('show')).toBe(true);
            expect(mockOverlay.classList.contains('show')).toBe(true);
        });

        it('closes menu when close button is clicked', () => {
            mockMenu.classList.add('show');
            mockOverlay.classList.add('show');

            const clickEvent = new MouseEvent('click', { detail: 1 });
            mockCloseBtn.dispatchEvent(clickEvent);

            expect(mobileMenu.isOpen()).toBe(false);
            expect(mockMenu.classList.contains('show')).toBe(false);
            expect(mockOverlay.classList.contains('show')).toBe(false);
        });

        it('closes menu when overlay is clicked', () => {
            mockMenu.classList.add('show');
            mockOverlay.classList.add('show');

            const clickEvent = new MouseEvent('click', { detail: 1 });
            mockOverlay.dispatchEvent(clickEvent);

            expect(mobileMenu.isOpen()).toBe(false);
            expect(mockMenu.classList.contains('show')).toBe(false);
            expect(mockOverlay.classList.contains('show')).toBe(false);
        });

        it('focuses close button when menu is opened with keyboard', () => {
            const openEvent = new MouseEvent('click', { detail: 0 }); // detail: 0 = keyboard
            mockOpenBtn.dispatchEvent(openEvent);

            expect(document.activeElement).toBe(mockCloseBtn);
        });

        it('focuses open button when menu is closed with keyboard', () => {
            mockMenu.classList.add('show');
            mockOverlay.classList.add('show');

            const closeEvent = new MouseEvent('click', { detail: 0 }); // detail: 0 = keyboard
            mockCloseBtn.dispatchEvent(closeEvent);

            expect(document.activeElement).toBe(mockOpenBtn);
        });

        it('closes menu when Escape is pressed', () => {
            mockMenu.classList.add('show');
            mockOverlay.classList.add('show');

            const escapeEvent = new KeyboardEvent('keyup', { key: 'Escape' });
            document.dispatchEvent(escapeEvent);

            expect(mobileMenu.isOpen()).toBe(false);
        });

        it('focuses open button after Escape closes menu', () => {
            mockMenu.classList.add('show');
            mockOverlay.classList.add('show');

            const escapeEvent = new KeyboardEvent('keyup', { key: 'Escape' });
            document.dispatchEvent(escapeEvent);

            expect(document.activeElement).toBe(mockOpenBtn);
        });

        it('calls trapFocus when keydown is pressed and mobile menu is open', () => {
            mockMenu.classList.add('show');
            mockOverlay.classList.add('show');

            const keydownEvent = new KeyboardEvent('keydown', { key: 'Tab' });
            document.dispatchEvent(keydownEvent);

            expect(trapFocusModule.trapFocus).toHaveBeenCalled();
        });
    });

    describe('responsive layout', () => {
        it('arranges elements for desktop layout initially', () => {
            setMediaQueryMatches(false); // Desktop
            mobileMenu = new MobileMenu(createConfig());

            // On desktop, color mode button should be in nav container
            expect(mockNavContainer.contains(mockColorModeBtn)).toBe(true);
        });

        it('updates layout when media query changes to mobile', () => {
            setMediaQueryMatches(false); // Start desktop
            mobileMenu = new MobileMenu(createConfig());

            // Verify initial state - color mode in nav container
            expect(mockNavContainer.contains(mockColorModeBtn)).toBe(true);

            // Change to mobile
            triggerMediaQueryChange(true);

            // Now should be in navigation
            expect(mockNavigation.contains(mockColorModeBtn)).toBe(true);
        });

        it('updates layout when media query changes to desktop', () => {
            setMediaQueryMatches(true); // Start mobile
            mobileMenu = new MobileMenu(createConfig());

            // Verify initial state - color mode in navigation
            expect(mockNavigation.contains(mockColorModeBtn)).toBe(true);

            // Change to desktop
            triggerMediaQueryChange(false);

            // Now should be back in nav container
            expect(mockNavContainer.contains(mockColorModeBtn)).toBe(true);
        });

        it('closes menu when window resizes above mobile breakpoint', () => {
            setMediaQueryMatches(false); // Desktop initially
            mobileMenu = new MobileMenu(createConfig());

            // Open menu
            mockMenu.classList.add('show');
            mockOverlay.classList.add('show');
            expect(mobileMenu.isOpen()).toBe(true);

            // Mock window resize to desktop size (above 900px breakpoint)
            Object.defineProperty(window, 'innerWidth', {
                writable: true,
                configurable: true,
                value: 1000,
            });

            const resizeEvent = new Event('resize');
            window.dispatchEvent(resizeEvent);

            expect(mobileMenu.isOpen()).toBe(false);
            expect(mockMenu.classList.contains('show')).toBe(false);
            expect(mockOverlay.classList.contains('show')).toBe(false);
        });
    });
});
