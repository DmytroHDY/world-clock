import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import AuthProvider from "./context/AuthProvider";

import App from "./App";

import "../css/tokens.css";
import "../css/style.css";

const root = document.getElementById("root");

if (!root) {
    throw new Error("Root element not found.");
}

createRoot(root).render(
    <StrictMode>
        <HashRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </HashRouter>
    </StrictMode>,
);
