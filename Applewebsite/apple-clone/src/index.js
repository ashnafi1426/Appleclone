// index.js
import React from "react";
import { createRoot } from "react-dom/client"; // ✅ new import
import App from "./App";
import 'bootstrap/dist/css/bootstrap.min.css';
const container = document.getElementById("root");
const root = createRoot(container); // ✅ create root
root.render(<App />); // ✅ render app
