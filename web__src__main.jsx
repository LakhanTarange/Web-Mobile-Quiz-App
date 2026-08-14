import React from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import App from "./App";
import AdminApp from "./AdminApp";

const isAdmin = window.location.pathname.startsWith("/admin");
createRoot(document.getElementById("root")).render(isAdmin ? <AdminApp /> : <App />);
