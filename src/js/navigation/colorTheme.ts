export class ThemeManager {
    private prefersDark: boolean;

    private systemIcon: HTMLElement;

    private lightIcon: HTMLElement;

    private darkIcon: HTMLElement;

    private metaColorScheme: HTMLElement;

    private button: HTMLElement;

    constructor(systemId: string, lightId: string, darkId: string) {
        this.systemIcon = document.getElementById(systemId)!;
        this.lightIcon = document.getElementById(lightId)!;
        this.darkIcon = document.getElementById(darkId)!;
        this.button = this.systemIcon.parentElement!;
        this.metaColorScheme = document.querySelector('meta[name="color-scheme"]')!;
        this.prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

        this.initTheme();
    }

    /** Shows the correct theme and icon in the cycle */
    public cycleTheme() {
        const currentTheme = this.metaColorScheme?.getAttribute('content');

        let newTheme;

        this.resetIcons();

        // If in system mode, then next cycle will be light (if dark OS preference)
        // or dark (if in light OS preference)
        // ELse, if in light mode, then next cycle will be dark (if dark OS preference)
        // or system (if in light OS preference)
        // Else, we are in dark mode, then next cycle will be system (if dark OS
        // preference) or light (if in light OS preference)
        if (currentTheme === 'dark light') {
            if (this.prefersDark) {
                newTheme = 'light';
                this.metaColorScheme.setAttribute('content', 'light');
                this.darkIcon.hidden = false;
                this.button.setAttribute('aria-label', 'Toggle dark mode');
            } else {
                newTheme = 'dark';
                this.metaColorScheme.setAttribute('content', 'dark');
                this.lightIcon.hidden = false;
                this.button.setAttribute('aria-label', 'Toggle light mode');
            }
        } else if (currentTheme === 'light') {
            if (this.prefersDark) {
                newTheme = 'dark';
                this.metaColorScheme.setAttribute('content', 'dark');
                this.systemIcon.hidden = false;
                this.button.setAttribute('aria-label', 'Toggle system mode');
            } else {
                newTheme = 'system';
                this.metaColorScheme.setAttribute('content', 'dark light');
                this.configureSystem();
                localStorage.removeItem('theme');
            }
        } else if (this.prefersDark) {
            newTheme = 'system';
            this.metaColorScheme.setAttribute('content', 'dark light');
            this.configureSystem();
            localStorage.removeItem('theme');
        } else {
            newTheme = 'light';
            this.metaColorScheme.setAttribute('content', 'light');
            this.systemIcon.hidden = false;
            this.button.setAttribute('aria-label', 'Toggle system mode');
        }

        if (newTheme !== 'system') {
            localStorage.setItem('theme', newTheme);
        }
    }

    /** Initializes theme. If no theme saved, defaults to OS system preference */
    public initTheme() {
        const savedTheme = localStorage.getItem('theme');

        // Start out with all icons hidden
        this.resetIcons();

        // If the user hasn't saved a theme preference, then they are in system mode.
        // Ensure we are thus showing the correct icon
        if (!savedTheme) {
            this.configureSystem();
        // Else, the user has explicitly chosen light or dark mode on the site. We
        // want to respect that preference when they navigate between pages.
        } else {
            this.metaColorScheme.setAttribute('content', savedTheme);
            this.configureLightDark(savedTheme as string);
        }
    }

    /**
     * Listens for OS preference changes
     * @param e - The event
     */
    public listenThemeChange(e: MediaQueryListEvent) {
        this.prefersDark = e.matches;

        const currentTheme = this.metaColorScheme.getAttribute('content');

        // If we are in system mode, then the color theme changes automatically,
        // so we need to also update the button icon accordingly
        if (currentTheme === 'dark light') {
            this.resetIcons();
            this.configureSystem();
        // Else, we are in either light or dark mode, in which case changing the OS
        // theme will not change the color scheme on the page. Since we are in a saved
        // theme, we need to update the icon to show what the next click will do (as the
        // cycle changes depending on if you're in light or dark mode)
        } else {
            this.resetIcons();
            this.configureLightDark(currentTheme as string);
        }
    }

    /**
     * Ensures the correct color theme icon is shown based on the saved theme
     * and the user's OS preference
     * @param theme - The saved theme
     */
    private configureLightDark(theme: string) {
        if (theme === 'light') {
            if (this.prefersDark) {
                // User preference is dark
                // Theme is light now, so cycle is sun -> moon -> system
                // We are on sun now, so next cycle is moon (dark)
                this.darkIcon.hidden = false;
                this.button.setAttribute('aria-label', 'Toggle dark mode');
            } else {
                // User preference is light
                // Theme is light now, so cycle is moon -> sun -> system
                // We are on sun now, so next cycle is system
                this.systemIcon.hidden = false;
                this.button.setAttribute('aria-label', 'Toggle system mode');
            }
        } else if (theme === 'dark') {
            if (this.prefersDark) {
                // User preference is dark
                // Theme is dark now, so cycle is sun -> moon -> system
                // We are on moon now, so next cycle is system
                this.systemIcon.hidden = false;
                this.button.setAttribute('aria-label', 'Toggle system mode');
            } else {
                // User preference is light
                // Theme is dark now, so cycle is moon -> sun -> system
                // We are on moon now, so next cycle is sun (light)
                this.lightIcon.hidden = false;
                this.button.setAttribute('aria-label', 'Toggle light mode');
            }
        }
    }

    /** Shows the correct default color theme icon when there is no saved theme */
    private configureSystem() {
        if (this.prefersDark) {
            this.lightIcon.hidden = false;
            this.button.setAttribute('aria-label', 'Toggle light mode');
        } else {
            this.darkIcon.hidden = false;
            this.button.setAttribute('aria-label', 'Toggle dark mode');
        }
    }

    /** Hides all color theme icons */
    private resetIcons() {
        this.systemIcon.hidden = true;
        this.lightIcon.hidden = true;
        this.darkIcon.hidden = true;
        this.button.setAttribute('aria-label', '');
    }
}
