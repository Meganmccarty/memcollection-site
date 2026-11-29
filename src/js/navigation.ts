import { ThemeManager } from './navigation/colorTheme';
import { MobileMenu } from './navigation/mobileMenu';

export function initializeNavigation() {
    // Initialize mobile menu
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const mobileMenu = new MobileMenu({
        menuId: 'menu',
        overlayId: 'overlay',
        openBtnId: 'open-menu',
        closeBtnId: 'close-menu',
        navigationId: 'navigation',
        navContainerId: 'nav-container',
        colorModeBtnSelector: '#color-mode',
        homeLinkId: 'home-link',
    });

    // Initialize theme manager
    const themeManager = new ThemeManager('system-mode', 'light-mode', 'dark-mode');

    // Theme change listener
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        themeManager.listenThemeChange(e);
    });

    // Theme button click
    const colorModeBtn = document.querySelector('#color-mode');
    colorModeBtn?.addEventListener('click', () => themeManager.cycleTheme());
}

document.addEventListener('DOMContentLoaded', () => initializeNavigation());
