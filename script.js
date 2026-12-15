
/**
 * ============================================================
 * PORTAFOLIO - ISAI REYES PEÑA
 * Archivo: script.js
 * ============================================================
 *
 * Funcionalidades:
 * 1. Navegación entre secciones.
 * 2. Menú móvil responsive.
 * 3. Modo claro / oscuro.
 * 4. Persistencia del tema.
 * 5. Carga dinámica de secciones HTML.
 * 6. Detección de sección activa.
 * 7. Actualización del año.
 * 8. Navegación con historial del navegador.
 * 9. Accesibilidad mediante teclado.
 */

"use strict";

/* ============================================================
   CONFIGURACIÓN GENERAL
============================================================ */

const CONFIG = {
    scrollBehavior: "smooth",
    sectionOffset: 90,
    includeSelector: "[data-include]",
    defaultTheme: "light",
    themeStorageKey: "theme"
};

/* ============================================================
   ELEMENTOS DEL DOM
============================================================ */

const DOM = {
    html: document.documentElement,
    body: document.body,
    nav: document.querySelector(".nav"),
    navMenu: document.getElementById("nav-menu"),
    navToggle: document.getElementById("nav-toggle"),
    themeToggle: document.getElementById("theme-toggle"),
    year: document.getElementById("year"),
    main: document.getElementById("main")
};

/* ============================================================
   UTILIDADES
============================================================ */

const Utils = {

    /**
     * Comprueba si existe un elemento.
     */
    exists(element) {
        return element !== null && element !== undefined;
    },

    /**
     * Obtiene el identificador de una sección desde un enlace.
     */
    getTargetId(link) {
        const href = link.getAttribute("href");

        if (!href || !href.startsWith("#")) {
            return null;
        }

        return decodeURIComponent(href.slice(1));
    },

    /**
     * Comprueba si el dispositivo está en modo móvil.
     */
    isMobile() {
        return window.matchMedia("(max-width: 768px)").matches;
    },

    /**
     * Comprueba si el usuario prefiere movimiento reducido.
     */
    prefersReducedMotion() {
        return window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
    },

    /**
     * Obtiene el tema guardado.
     */
    getSavedTheme() {
        try {
            return localStorage.getItem(CONFIG.themeStorageKey);
        } catch (error) {
            return null;
        }
    },

    /**
     * Guarda el tema seleccionado.
     */
    saveTheme(theme) {
        try {
            localStorage.setItem(CONFIG.themeStorageKey, theme);
        } catch (error) {
            console.warn("No se pudo guardar el tema:", error);
        }
    }
};

/* ============================================================
   1. NAVEGACIÓN ENTRE SECCIONES
============================================================ */

const Navigation = {

    init() {
        this.initSmoothScroll();
        this.initActiveSection();
        this.initHistoryNavigation();
    },

    /**
     * Desplazamiento suave entre secciones.
     */
    initSmoothScroll() {

        document.addEventListener("click", (event) => {

            const link = event.target.closest('a[href^="#"]');

            if (!link) return;

            // No intervenir en enlaces con acciones especiales.
            if (
                link.hasAttribute("download") ||
                link.target === "_blank"
            ) {
                return;
            }

            const targetId = Utils.getTargetId(link);

            if (!targetId) return;

            const target = document.getElementById(targetId);

            if (!target) return;

            event.preventDefault();

            this.scrollToSection(target);

            // Actualizar la dirección sin recargar.
            if (window.location.hash !== `#${targetId}`) {
                history.pushState(
                    null,
                    "",
                    `#${encodeURIComponent(targetId)}`
                );
            }

            // Cerrar menú móvil después de navegar.
            MobileMenu.close();
        });
    },

    /**
     * Desplazamiento a una sección.
     */
    scrollToSection(target) {

        if (!target) return;

        const reducedMotion = Utils.prefersReducedMotion();

        const headerHeight = DOM.nav
            ? DOM.nav.getBoundingClientRect().height
            : CONFIG.sectionOffset;

        const targetPosition =
            target.getBoundingClientRect().top +
            window.scrollY -
            headerHeight;

        window.scrollTo({
            top: Math.max(0, targetPosition),
            behavior: reducedMotion ? "auto" : CONFIG.scrollBehavior
        });
    },

    /**
     * Detecta la sección visible y actualiza el menú.
     */
    initActiveSection() {

        const sections = document.querySelectorAll(
            "main section[id]"
        );

        const links = document.querySelectorAll(
            '.nav__links a[href^="#"]'
        );

        if (!sections.length || !links.length) return;

        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(
            (entries) => {

                entries.forEach((entry) => {

                    if (!entry.isIntersecting) return;

                    const sectionId = entry.target.id;

                    links.forEach((link) => {

                        const linkId = Utils.getTargetId(link);

                        const isActive = linkId === sectionId;

                        link.classList.toggle(
                            "is-active",
                            isActive
                        );

                        if (isActive) {
                            link.setAttribute(
                                "aria-current",
                                "location"
                            );
                        } else {
                            link.removeAttribute("aria-current");
                        }
                    });

                });

            },
            {
                root: null,
                rootMargin: "-20% 0px -65% 0px",
                threshold: 0
            }
        );

        sections.forEach((section) => {
            observer.observe(section);
        });
    },

    /**
     * Permite navegar atrás y adelante en el navegador.
     */
    initHistoryNavigation() {

        window.addEventListener("popstate", () => {

            const targetId = decodeURIComponent(
                window.location.hash.slice(1)
            );

            if (!targetId) {
                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

                return;
            }

            const target = document.getElementById(targetId);

            if (target) {
                this.scrollToSection(target);
            }
        });

    }

};

/* ============================================================
   2. MENÚ RESPONSIVE / MÓVIL
============================================================ */

const MobileMenu = {

    init() {

        if (!DOM.navToggle || !DOM.navMenu) return;

        DOM.navToggle.addEventListener("click", () => {
            this.toggle();
        });

        // Cerrar al presionar Escape.
        document.addEventListener("keydown", (event) => {

            if (event.key === "Escape") {
                this.close();
                DOM.navToggle.focus();
            }

        });

        // Cerrar al hacer clic fuera del menú.
        document.addEventListener("click", (event) => {

            if (!this.isOpen()) return;

            const clickedInsideMenu =
                DOM.navMenu.contains(event.target);

            const clickedToggle =
                DOM.navToggle.contains(event.target);

            if (!clickedInsideMenu && !clickedToggle) {
                this.close();
            }

        });

        // Cerrar si cambia a escritorio.
        window.addEventListener("resize", () => {

            if (!Utils.isMobile()) {
                this.close();
            }

        });

    },

    toggle() {

        if (this.isOpen()) {
            this.close();
        } else {
            this.open();
        }

    },

    open() {

        DOM.navMenu.classList.add("is-open");

        DOM.navToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        DOM.navToggle.setAttribute(
            "aria-label",
            "Cerrar menú"
        );

        DOM.body.classList.add("menu-open");

    },

    close() {

        if (!DOM.navMenu || !DOM.navToggle) return;

        DOM.navMenu.classList.remove("is-open");

        DOM.navToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        DOM.navToggle.setAttribute(
            "aria-label",
            "Abrir menú"
        );

        DOM.body.classList.remove("menu-open");

    },

    isOpen() {

        return DOM.navMenu
            ? DOM.navMenu.classList.contains("is-open")
            : false;

    }

};

/* ============================================================
   3. MODO CLARO Y OSCURO
============================================================ */

const Theme = {

    current: CONFIG.defaultTheme,

    init() {

        this.loadTheme();

        if (!DOM.themeToggle) return;

        DOM.themeToggle.addEventListener("click", () => {
            this.toggle();
        });

    },

    /**
     * Carga el tema guardado o el tema del sistema.
     */
    loadTheme() {

        const savedTheme = Utils.getSavedTheme();

        let theme;

        if (savedTheme === "light" || savedTheme === "dark") {

            theme = savedTheme;

        } else {

            const prefersDark = window.matchMedia(
                "(prefers-color-scheme: dark)"
            ).matches;

            theme = prefersDark ? "dark" : "light";

        }

        this.setTheme(theme, false);

    },

    /**
     * Cambia el tema.
     */
    toggle() {

        const newTheme =
            this.current === "dark" ? "light" : "dark";

        this.setTheme(newTheme, true);

    },

    /**
     * Aplica el tema al documento.
     */
    setTheme(theme, save = true) {

        if (theme !== "light" && theme !== "dark") return;

        this.current = theme;

        DOM.html.setAttribute("data-theme", theme);

        DOM.html.style.colorScheme = theme;

        if (save) {
            Utils.saveTheme(theme);
        }

        this.updateButton();

    },

    /**
     * Actualiza accesibilidad del botón.
     */
    updateButton() {

        if (!DOM.themeToggle) return;

        const isDark = this.current === "dark";

        DOM.themeToggle.setAttribute(
            "aria-label",
            isDark
                ? "Cambiar a tema claro"
                : "Cambiar a tema oscuro"
        );

        DOM.themeToggle.setAttribute(
            "title",
            isDark
                ? "Cambiar a tema claro"
                : "Cambiar a tema oscuro"
        );

    }

};

/* ============================================================
   4. CARGA DINÁMICA DE ARCHIVOS HTML
============================================================ */

const SectionLoader = {

    async init() {

        const containers = document.querySelectorAll(
            CONFIG.includeSelector
        );

        if (!containers.length) return;

        await Promise.all(
            Array.from(containers).map((container) => {
                return this.load(container);
            })
        );

    },

    /**
     * Carga el contenido HTML indicado en data-include.
     *
     * Ejemplo:
     * <div data-include="sections/about.html"></div>
     */
    async load(container) {

        const file = container.dataset.include;

        if (!file) return;

        container.setAttribute("aria-busy", "true");

        try {

            const response = await fetch(file);

            if (!response.ok) {
                throw new Error(
                    `Error HTTP ${response.status}: ${file}`
                );
            }

            const html = await response.text();

            container.innerHTML = html;

            container.removeAttribute("aria-busy");

            container.dataset.loaded = "true";

            container.dispatchEvent(
                new CustomEvent("section:loaded", {
                    bubbles: true,
                    detail: {
                        file: file
                    }
                })
            );

        } catch (error) {

            console.error(
                `No se pudo cargar la sección ${file}:`,
                error
            );

            container.innerHTML = `
                <p class="section__error" role="alert">
                    No fue posible cargar este contenido.
                    Inténtalo nuevamente.
                </p>
            `;

            container.removeAttribute("aria-busy");

            container.dataset.loaded = "false";

        }

    }

};

/* ============================================================
   5. ACTUALIZACIÓN AUTOMÁTICA DEL AÑO
============================================================ */

const Footer = {

    init() {

        if (!DOM.year) return;

        DOM.year.textContent = new Date().getFullYear();

    }

};

/* ============================================================
   6. ACCESIBILIDAD
============================================================ */

const Accessibility = {

    init() {

        this.initSkipLink();
        this.initExternalLinks();

    },

    /**
     * Mejora el enlace para saltar al contenido.
     */
    initSkipLink() {

        const skipLink = document.querySelector(".skip-link");

        if (!skipLink) return;

        skipLink.addEventListener("click", () => {

            const main = DOM.main;

            if (!main) return;

            main.setAttribute("tabindex", "-1");

            main.focus({
                preventScroll: true
            });

        });

    },

    /**
     * Los enlaces externos deben tener protección.
     */
    initExternalLinks() {

        const externalLinks = document.querySelectorAll(
            'a[target="_blank"]'
        );

        externalLinks.forEach((link) => {

            link.setAttribute(
                "rel",
                "noopener noreferrer"
            );

        });

    }

};

/* ============================================================
   7. INICIALIZACIÓN GENERAL
============================================================ */

const App = {

    async init() {

        console.info(
            "🚀 Portafolio de ISAI REYES PEÑA iniciado."
        );

        // Inicializar funcionalidades.
        Theme.init();

        MobileMenu.init();

        Footer.init();

        Accessibility.init();

        Navigation.init();

        // Cargar secciones HTML externas.
        await SectionLoader.init();

        // Permitir enlaces directos después de cargar contenido.
        this.handleInitialHash();

        console.info(
            "✅ Todas las funcionalidades están listas."
        );

    },

    /**
     * Permite abrir directamente:
     * index.html#projects
     * index.html#about
     * index.html#contact
     */
    handleInitialHash() {

        if (!window.location.hash) return;

        const targetId = decodeURIComponent(
            window.location.hash.slice(1)
        );

        if (!targetId) return;

        const target = document.getElementById(targetId);

        if (!target) return;

        // Esperar al renderizado del contenido.
        requestAnimationFrame(() => {

            Navigation.scrollToSection(target);

        });

    }

};

/* ============================================================
   EJECUCIÓN
============================================================ */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        () => App.init()
    );

} else {

    App.init();

}
