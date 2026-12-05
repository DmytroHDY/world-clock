import { useEffect, useRef } from "react";

import { NavLink } from "react-router-dom";

import AuthNav from "./AuthNav";

interface SidebarProps {
    open: boolean;
    onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
    const closeButton = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (open) {
            closeButton.current?.focus();
        }
    }, [open]);

    return (
        <>
            <aside
                className={`site-sidebar ${open ? "is-open" : ""}`}
                id="mobile-sidebar"
                aria-label="Мобільна навігація"
                aria-hidden={!open}
                inert={!open}
            >
                <div className="sidebar-header">
                    <h2>Меню</h2>

                    <button
                        ref={closeButton}
                        className="sidebar-close"
                        type="button"
                        aria-label="Закрити меню"
                        onClick={onClose}
                    >
                        &times;
                    </button>
                </div>

                <nav aria-label="Мобільна навігація">
                    <ul className="site-nav">
                        <li>
                            <NavLink to="/" end onClick={onClose}>
                                Головна
                            </NavLink>
                        </li>

                        <li>
                            <NavLink to="/cities" onClick={onClose}>
                                Міста
                            </NavLink>
                        </li>

                        <li>
                            <NavLink to="/contact" onClick={onClose}>
                                Зворотний зв'язок
                            </NavLink>
                        </li>

                        <li>
                            <AuthNav onNavigate={onClose} />
                        </li>
                    </ul>
                </nav>
            </aside>

            <button
                className={`sidebar-backdrop ${open ? "is-visible" : ""}`}
                type="button"
                aria-label="Закрити меню"
                tabIndex={-1}
                onClick={onClose}
            />
        </>
    );
}
