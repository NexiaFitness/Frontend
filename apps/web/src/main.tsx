/**
 * main.tsx — Punto de entrada de la app web de NEXIA.
 * Contexto: las rutas siguen en App con <Routes>. El router es createBrowserRouter con una sola
 * ruta que lo cubre todo, porque solo él deja preguntar antes de salir de una pantalla (useBlocker).
 * Notas de mantenimiento: flags v7 activos para no acumular avisos de React Router.
 * @author Frontend Team
 * @updated 9.2.0 — BrowserRouter pasa a createBrowserRouter
 */

import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { Provider } from "react-redux";
import { store } from "@nexia/shared";
import { RouterProvider, createBrowserRouter } from "react-router-dom";
import "./index.css";

// Inicializar storage ANTES de crear el store
import { initStorage } from '@nexia/shared/storage/IStorage';
import { webStorage } from './storage/webStorage';
import { registerPreloadErrorRecovery } from "./lib/lazyWithRetry";
import {
  registerClientErrorReporting,
  reportClientError,
} from "./lib/clientErrorReporter";
import { registerAuthRefreshPlatform } from "./platform/authRefreshPlatform";
import { registerSessionSyncPlatform } from "./platform/sessionSyncPlatform";
import { installAthleteRunWakeLockVisibilityRecovery } from "./platform/wakeLock";

initStorage(webStorage);

registerClientErrorReporting();
registerAuthRefreshPlatform();
registerSessionSyncPlatform();
installAthleteRunWakeLockVisibilityRecovery();
// vite:preloadError también salta en la precarga del menú. No recargar aquí:
// la decisión vive en lazyWithRetry, cuando alguien abre de verdad esa pantalla.
registerPreloadErrorRecovery({
  onFallback: () => {
    reportClientError({
      kind: "chunk_load",
      message: "vite:preloadError",
    });
  },
});

const router = createBrowserRouter([{ path: "*", element: <App /> }], {
  future: { v7_relativeSplatPath: true },
});

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </Provider>
  </React.StrictMode>
);