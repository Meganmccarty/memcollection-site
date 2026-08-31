/** @jest-environment jsdom */
import { expect } from '@jest/globals';
import { ThemeManager } from './colorTheme';

describe('ThemeManager', () => {
    let mockSystemIcon: HTMLElement;
    let mockLightIcon: HTMLElement;
    let mockDarkIcon: HTMLElement;
    let mockButton: HTMLElement;
    let mockMetaColorScheme: HTMLElement;
    let mockMatchMedia: jest.Mock;

    function setOSPreference(prefersDark: boolean) {
        mockMatchMedia.mockImplementation((query) => ({
            matches: query === '(prefers-color-scheme: dark)' ? prefersDark : false,
            media: query,
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn(),
        }));
    }

    beforeEach(() => {
        mockSystemIcon = document.createElement('div');
        mockLightIcon = document.createElement('div');
        mockDarkIcon = document.createElement('div');
        mockButton = document.createElement('button');
        mockMetaColorScheme = document.createElement('meta');

        mockSystemIcon.id = 'system-mode';
        mockLightIcon.id = 'light-mode';
        mockDarkIcon.id = 'dark-mode';
        mockMetaColorScheme.setAttribute('content', 'dark light');
        mockMetaColorScheme.setAttribute('name', 'color-scheme');

        mockButton.appendChild(mockSystemIcon);
        mockButton.appendChild(mockLightIcon);
        mockButton.appendChild(mockDarkIcon);

        document.body.appendChild(mockButton);
        document.head.appendChild(mockMetaColorScheme);

        localStorage.clear();

        mockMatchMedia = jest.fn();
        Object.defineProperty(window, 'matchMedia', {
            writable: true,
            value: mockMatchMedia,
        });
    });

    afterEach(() => {
        mockButton.removeChild(mockSystemIcon);
        mockButton.removeChild(mockLightIcon);
        mockButton.removeChild(mockDarkIcon);

        document.body.removeChild(mockButton);
        document.head.removeChild(mockMetaColorScheme);

        localStorage.clear();
    });

    describe('initTheme', () => {
        describe('OS dark mode preference', () => {
            let themeManager: ThemeManager;

            beforeEach(() => {
                // OS dark preference
                setOSPreference(true);
                themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');
            });

            it('initializes with system mode and light icon if no theme saved', () => {
                // Technically don't need to call this, as initTheme() is called
                // in the constructor (just trying to be explicit)
                themeManager.initTheme();

                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark light');
                expect(localStorage.getItem('theme')).toBeNull();
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');
            });

            it('initializes with saved light theme and dark icon', () => {
                localStorage.setItem('theme', 'light');
                themeManager.initTheme();

                expect(mockMetaColorScheme.getAttribute('content')).toBe('light');
                expect(localStorage.getItem('theme')).toBe('light');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');
            });

            it('initializes with saved dark theme and system icon', () => {
                localStorage.setItem('theme', 'dark');
                themeManager.initTheme();

                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark');
                expect(localStorage.getItem('theme')).toBe('dark');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');
            });
        });

        describe('OS light mode preference', () => {
            let themeManager: ThemeManager;

            beforeEach(() => {
                // OS light preference
                setOSPreference(false);
                themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');
            });

            it('initializes with system mode and dark icon if no theme saved', () => {
                // Technically don't need to call this, as initTheme() is called
                // in the constructor (just trying to be explicit)
                themeManager.initTheme();

                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark light');
                expect(localStorage.getItem('theme')).toBeNull();
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');
            });

            it('initializes with saved light theme and system icon', () => {
                localStorage.setItem('theme', 'light');
                themeManager.initTheme();

                expect(mockMetaColorScheme.getAttribute('content')).toBe('light');
                expect(localStorage.getItem('theme')).toBe('light');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');
            });

            it('initializes with saved dark theme and light icon', () => {
                localStorage.setItem('theme', 'dark');
                themeManager.initTheme();

                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark');
                expect(localStorage.getItem('theme')).toBe('dark');
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');
            });
        });
    });

    describe('listenThemeChange', () => {
        describe('OS dark mode preference', () => {
            beforeEach(() => {
                // OS dark preference
                setOSPreference(true);
            });

            it('updates icon from light to dark when OS preference changes in system mode', () => {
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in system mode with dark OS preference
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');

                // OS preference changes from dark to light
                const event = {
                    matches: false,
                    media: '(prefers-color-scheme: dark)',
                } as MediaQueryListEvent;

                themeManager.listenThemeChange(event);

                // Still in system mode, but OS preference is now light
                // Next cycle is dark
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');
            });

            it('updates icon from light to system when OS preference changes in light theme', () => {
                localStorage.setItem('theme', 'light');
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in light mode with dark OS preference
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');

                // OS preference changes from dark to light
                const event = {
                    matches: false,
                    media: '(prefers-color-scheme: dark)',
                } as MediaQueryListEvent;

                themeManager.listenThemeChange(event);

                // Still in light mode, but OS preference is now light
                // Next cycle is system
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');
            });

            it('updates icon from dark to light when OS preference changes in dark theme', () => {
                localStorage.setItem('theme', 'dark');
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in dark mode with dark OS preference
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');

                // OS preference changes from dark to light
                const event = {
                    matches: false,
                    media: '(prefers-color-scheme: dark)',
                } as MediaQueryListEvent;

                themeManager.listenThemeChange(event);

                // Still in dark mode, but OS preference is now light
                // Next cycle is light
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');
            });
        });

        describe('OS light mode preference', () => {
            beforeEach(() => {
                // OS light preference
                setOSPreference(false);
            });

            it('updates icon from dark to light when OS preference changes in system mode', () => {
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in system mode with light OS preference
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');

                // OS preference changes from light to dark
                const event = {
                    matches: true,
                    media: '(prefers-color-scheme: dark)',
                } as MediaQueryListEvent;

                themeManager.listenThemeChange(event);

                // Still in system mode, but OS preference is now dark
                // Next cycle is light
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');
            });

            it('updates icon from dark to system when OS preference changes in dark theme', () => {
                localStorage.setItem('theme', 'dark');
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in dark mode with light OS preference
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');

                // OS preference changes from light to dark
                const event = {
                    matches: true,
                    media: '(prefers-color-scheme: dark)',
                } as MediaQueryListEvent;

                themeManager.listenThemeChange(event);

                // Still in dark mode, but OS preference is now dark
                // Next cycle is system
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');
            });

            it('updates icon from light to dark when OS preference changes in light theme', () => {
                localStorage.setItem('theme', 'light');
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in light mode with light OS preference
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');

                // OS preference changes from light to dark
                const event = {
                    matches: true,
                    media: '(prefers-color-scheme: dark)',
                } as MediaQueryListEvent;

                themeManager.listenThemeChange(event);

                // Still in light mode, but OS preference is now dark
                // Next cycle is dark
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');
            });
        });
    });

    describe('cycleTheme', () => {
        describe('OS dark mode preference', () => {
            beforeEach(() => {
                // OS dark preference
                setOSPreference(true);
            });

            it('cycles to light mode when in system mode', () => {
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in system mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark light');
                expect(localStorage.getItem('theme')).toBeNull();
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');

                themeManager.cycleTheme();

                // Now in light mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('light');
                expect(localStorage.getItem('theme')).toBe('light');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');
            });

            it('cycles to dark mode when in light mode', () => {
                localStorage.setItem('theme', 'light');
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in light mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('light');
                expect(localStorage.getItem('theme')).toBe('light');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');

                themeManager.cycleTheme();

                // Now in dark mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark');
                expect(localStorage.getItem('theme')).toBe('dark');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');
            });

            it('cycles to system mode when in dark mode', () => {
                localStorage.setItem('theme', 'dark');
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in dark mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark');
                expect(localStorage.getItem('theme')).toBe('dark');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');

                themeManager.cycleTheme();

                // Now in system mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark light');
                expect(localStorage.getItem('theme')).toBeNull();
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');
            });
        });

        describe('OS light mode preference', () => {
            beforeEach(() => {
                // OS light preference
                setOSPreference(false);
            });

            it('cycles to dark mode when in system mode', () => {
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in system mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark light');
                expect(localStorage.getItem('theme')).toBeNull();
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');

                themeManager.cycleTheme();

                // Now in dark mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark');
                expect(localStorage.getItem('theme')).toBe('dark');
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');
            });

            it('cycles to light mode when in dark mode', () => {
                localStorage.setItem('theme', 'dark');
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in dark mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark');
                expect(localStorage.getItem('theme')).toBe('dark');
                expect(mockLightIcon.hidden).toBe(false);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle light mode');

                themeManager.cycleTheme();

                // Now in light mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('light');
                expect(localStorage.getItem('theme')).toBe('light');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');
            });

            it('cycles to system mode when in light mode', () => {
                localStorage.setItem('theme', 'light');
                const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

                // Start in light mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('light');
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(true);
                expect(mockSystemIcon.hidden).toBe(false);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle system mode');

                themeManager.cycleTheme();

                // Now in system mode
                expect(mockMetaColorScheme.getAttribute('content')).toBe('dark light');
                expect(localStorage.getItem('theme')).toBeNull();
                expect(mockLightIcon.hidden).toBe(true);
                expect(mockDarkIcon.hidden).toBe(false);
                expect(mockSystemIcon.hidden).toBe(true);
                expect(mockButton.getAttribute('aria-label')).toBe('Toggle dark mode');
            });
        });
    });
});
