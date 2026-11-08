function initSidebar(): void {
    const toggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
    const sidebar = document.querySelector<HTMLElement>(".site-sidebar");
    const closeButton = document.querySelector<HTMLButtonElement>(".sidebar-close");
    const backdrop = document.querySelector<HTMLButtonElement>(".sidebar-backdrop");

    if (!toggle || !sidebar || !closeButton || !backdrop) return;

    const openMenu = (): void => {
        sidebar.classList.add("is-open");
        backdrop.classList.add("is-visible");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Закрити меню");
        document.body.style.overflow = "hidden";
        closeButton.focus();
    };

    const closeMenu = (restoreFocus = true): void => {
        sidebar.classList.remove("is-open");
        backdrop.classList.remove("is-visible");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Відкрити меню");
        document.body.style.overflow = "";
        if (restoreFocus) toggle.focus();
    };

    toggle.addEventListener("click", () => {
        if (sidebar.classList.contains("is-open")) closeMenu();
        else openMenu();
    });

    closeButton.addEventListener("click", () => closeMenu());
    backdrop.addEventListener("click", () => closeMenu());

    sidebar.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => closeMenu(false));
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && sidebar.classList.contains("is-open")) closeMenu();
    });

    window.matchMedia("(min-width: 601px)").addEventListener("change", (event) => {
        if (event.matches && sidebar.classList.contains("is-open")) closeMenu(false);
    });
}

initSidebar();
