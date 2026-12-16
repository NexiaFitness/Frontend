/**
 * platform.ts — Reexportaciones de @nexia/shared (platform).
 * Contexto: barril por dominio; el punto de entrada público es index.ts.
 * Notas de mantenimiento: sin lógica; solo export *.
 * @author Frontend Team
 * @since 8.0.0
 */

// Services
export * from "../services/authService";


// Storage
export { initStorage, storage } from '../storage/IStorage';
export type { IStorage } from '../storage/IStorage';


// Components
export * from "../components/SmartNavigation";


// Dashboard hooks
export * from "../hooks/dashboard";


// Offline — cola ejecución atleta (F1)
export * from "../offline";


// PWA — detección instalación atleta
export * from "../pwa";


// Mocks (temporal - mientras backend implementa endpoints)
