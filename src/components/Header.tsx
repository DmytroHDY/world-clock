import type { Ref } from "react";

import { Link, NavLink } from "react-router-dom";

import type { Theme } from "../types/city";

import AuthNav from "./AuthNav";

interface HeaderProps {
    theme: Theme;
    menuOpen: boolean;
    onToggleTheme: () => void;
    onToggleMenu: () => void;
    menuButtonRef: Ref<HTMLButtonElement>;
}

export default function Header({
    theme,
    menuOpen,
    onToggleTheme,
    onToggleMenu,
    menuButtonRef,
}: HeaderProps) {
    const isDark = theme === "dark";

    return (
        <header className="site-header">
            <Link className="site-logo" to="/">
                World Clock
            </Link>

            <nav aria-label="Головна навігація">
                <ul className="site-nav">
                    <li>
                        <NavLink to="/" end>
                            Головна
                        </NavLink>
                    </li>

                    <li>
                        <NavLink to="/cities">Міста</NavLink>
                    </li>

                    <li>
                        <NavLink to="/contact">Зворотний зв'язок</NavLink>
                    </li>

                    <li>
                        <AuthNav />
                    </li>
                </ul>
            </nav>

            <button
                className="theme-toggle"
                type="button"
                aria-label={isDark ? "Увімкнути світлу тему" : "Увімкнути темну тему"}
                aria-pressed={isDark}
                onClick={onToggleTheme}
            >
                <span className="theme-toggle__icon" aria-hidden="true">
                    {isDark ? "☀" : "☾"}
                </span>

                <span className="theme-toggle__text">{isDark ? "Світла тема" : "Темна тема"}</span>
            </button>

            <button
                ref={menuButtonRef}
                className="menu-toggle"
                type="button"
                aria-label={menuOpen ? "Закрити меню" : "Відкрити меню"}
                aria-controls="mobile-sidebar"
                aria-expanded={menuOpen}
                onClick={onToggleMenu}
            >
                <span />
                <span />
                <span />
            </button>
        </header>
    );
}
