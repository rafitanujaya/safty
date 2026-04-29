import React from "react";
import { createRoot } from "react-dom/client";
import "../styles/style.css";
import PopupApp from "./components/PopupApp.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PopupApp />
  </React.StrictMode>
);