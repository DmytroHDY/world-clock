import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import Header from "./Header";
import Sidebar from "./Sidebar";
import Footer from "./Footer";

import { useTheme } from "../hooks/useTheme";

interface LayoutProps {
    children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
    const [menuOpen, setMenuOpen] = useState(false);

    const menuButtonRef = useRef<HTMLButtonElement>(null);

    const { theme, toggleTheme } = useTheme();

    useEffect(() => {
        if (!menuOpen) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        const menuButton = menuButtonRef.current;

        document.body.style.overflow = "hidden";

        const handleKeyDown = (event: KeyboardEvent): void => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        };

        const media = window.matchMedia("(min-width: 601px)");

        const handleResize = (event: MediaQueryListEvent): void => {
            if (event.matches) {
                setMenuOpen(false);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        media.addEventListener("change", handleResize);

        return () => {
            document.body.style.overflow = previousOverflow;

            document.removeEventListener("keydown", handleKeyDown);
            media.removeEventListener("change", handleResize);

            if (!media.matches) {
                menuButton?.focus();
            }
        };
    }, [menuOpen]);

    return (
        <div className="app-layout">
            <Header
                theme={theme}
                menuOpen={menuOpen}
                onToggleTheme={toggleTheme}
                onToggleMenu={() => setMenuOpen((previous) => !previous)}
                menuButtonRef={menuButtonRef}
            />

            {children}

            <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

            <Footer />
        </div>
    );
}
