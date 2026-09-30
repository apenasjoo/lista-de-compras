import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import "./index.css";
import App from "./App.jsx";

// Procura uma versão nova do app: a cada 30 minutos e sempre que o app volta para a tela.
// Se achar, troca o cache e recarrega a página sozinho.
registerSW({
  immediate: true,
  onRegisteredSW(_endereco, registro) {
    if (!registro) return;
    setInterval(() => registro.update(), 30 * 60 * 1000);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") registro.update();
    });
  },
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);