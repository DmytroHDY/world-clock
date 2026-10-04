const menuToggle = document.querySelector(".menu-toggle");
const sidebar = document.querySelector(".site-sidebar");
const closeButton = document.querySelector(".sidebar-close");
const backdrop = document.querySelector(".sidebar-backdrop");

function openMenu() {
    sidebar.classList.add("is-open");
    backdrop.classList.add("is-visible");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Закрити меню");
    document.body.style.overflow = "hidden";
    closeButton.focus();
}

function closeMenu() {
    sidebar.classList.remove("is-open");
    backdrop.classList.remove("is-visible");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Відкрити меню");
    document.body.style.overflow = "";
    menuToggle.focus();
}

menuToggle.addEventListener("click", () => {
    if (sidebar.classList.contains("is-open")) {
        closeMenu();
    } else {
        openMenu();
    }
});

closeButton.addEventListener("click", closeMenu);
backdrop.addEventListener("click", closeMenu);

sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        sidebar.classList.remove("is-open");
        backdrop.classList.remove("is-visible");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Відкрити меню");
        document.body.style.overflow = "";
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
        closeMenu();
    }
});