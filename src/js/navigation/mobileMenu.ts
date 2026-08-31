import { trapFocus } from '../utilities/trapFocus';

export interface MobileMenuConfig {
    menuId: string;
    overlayId: string;
    openBtnId: string;
    closeBtnId: string;
    navigationId: string;
    navContainerId: string;
    colorModeBtnSelector: string;
    homeLinkId: string;
}

export class MobileMenu {
    private menu: HTMLElement;

    private overlay: HTMLElement;

    private openBtn: HTMLElement;

    private closeBtn: HTMLElement;

    private navigation: HTMLElement;

    private navContainer: HTMLElement;

    private colorModeBtn: HTMLButtonElement;

    private homeLink: HTMLElement;

    private readonly mobileBreakpoint = 900;

    private readonly mobileWidth = window.matchMedia('(max-width: 699px)');

    constructor(config: MobileMenuConfig) {
        this.menu = document.getElementById(config.menuId)!;
        this.overlay = document.getElementById(config.overlayId)!;
        this.openBtn = document.getElementById(config.openBtnId)!;
        this.closeBtn = document.getElementById(config.closeBtnId)!;
        this.navigation = document.getElementById(config.navigationId)!;
        this.navContainer = document.getElementById(config.navContainerId)!;
        this.colorModeBtn = this.navContainer.querySelector(config.colorModeBtnSelector)!;
        this.homeLink = document.getElementById(config.homeLinkId)!;

        this.init();
    }

    public isOpen(): boolean {
        return this.menu.classList.contains('show');
    }

    private init() {
        this.updateResponsiveLayout(this.mobileWidth.matches);
        this.checkMenuVisibility();

        this.openBtn.addEventListener('click', (e) => this.open(e));
        this.closeBtn.addEventListener('click', (e) => this.close(e));
        this.overlay.addEventListener('click', (e) => this.close(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('resize', () => this.checkMenuVisibility());
        this.mobileWidth.addEventListener('change', (e) => this.handleResponsive(e));
    }

    private checkMenuVisibility() {
        if (window.innerWidth > this.mobileBreakpoint) {
            this.menu.classList.remove('show');
            this.overlay.classList.remove('show');
        }
    }

    private close(e: MouseEvent | KeyboardEvent) {
        this.menu.classList.remove('show');
        this.overlay.classList.remove('show');

        if (e.detail === 0) {
            this.openBtn.focus();
        }
    }

    private handleKeyDown(e: KeyboardEvent) {
        if (this.isOpen()) {
            trapFocus(e, this.menu);
        }
    }

    private handleKeyUp(e: KeyboardEvent) {
        if (this.isOpen() && e.key === 'Escape') {
            this.menu.classList.remove('show');
            this.overlay.classList.remove('show');
            this.openBtn.focus();
        }
    }

    private handleResponsive(e: MediaQueryListEvent) {
        this.updateResponsiveLayout(e.matches);
    }

    private open(e: MouseEvent | KeyboardEvent) {
        this.menu.classList.add('show');
        this.overlay.classList.add('show');

        if (e.detail === 0) {
            this.closeBtn.focus();
        }
    }

    private updateResponsiveLayout(isMobile: boolean) {
        if (isMobile) {
            [
                this.homeLink,
                this.colorModeBtn,
                this.openBtn,
                this.menu,
            ].forEach((item) => this.navigation.appendChild(item));
        } else {
            [
                this.openBtn,
                this.homeLink,
                this.menu,
            ].forEach((item) => this.navigation.appendChild(item));

            this.navContainer.appendChild(this.colorModeBtn);
        }
    }
}
