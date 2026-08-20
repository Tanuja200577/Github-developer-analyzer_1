import React from "react";
import ReactDOM from "react-dom/client";
import { Chart, registerables } from "chart.js";
import App from "./App.jsx";
import "./index.css";

// Registered once, here, instead of in every chart component.
Chart.register(...registerables);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
