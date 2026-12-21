import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom";
import App from "./App.jsx";
import { applySavedTheme } from "./lib/theme.js";
import "./styles/base.css";
import "./styles/issue2.css";
import "./styles/site.css";

applySavedTheme();

// HashRouter keeps every page at index.html (#/issue-02 and so on), so no host can show a 404 for a page link.
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </HashRouter>
  </React.StrictMode>
);
