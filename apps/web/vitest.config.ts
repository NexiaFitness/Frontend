/**
 * Vitest Configuration - Testing framework setup for NEXIA web application
 * 
 * Configura el entorno de testing con React Testing Library, mocking de APIs,
 * y setup profesional para tests unitarios e integración. Optimizado para
 * desarrollo eficiente con hot reload y coverage reporting.
 */

/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// La app se usa en España. En hora universal (la de CI) un día local nunca cae en el
// anterior y los fallos de fecha no salen. Va antes de crear los workers.
process.env.TZ = 'Europe/Madrid'

export default defineConfig({
    plugins: [react()],
    test: {
        // Exclude E2E specs (run with Playwright: pnpm -F web test:e2e)
        exclude: ['**/node_modules/**', '**/dist/**', '**/e2e/**'],

        // Environment configuration
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./src/test-utils/setup.ts'],

        // Default 5000ms timeout was triggering flaky failures on the full suite
        // (jsdom + RTK Query + 400+ tests saturate the runner under Windows I/O).
        // Individual tests pass when isolated; this gives breathing room without
        // masking real bugs.
        testTimeout: 20000,
        hookTimeout: 20000,

        // Coverage configuration
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html', 'lcov'],
            exclude: [
                'node_modules/',
                'src/test-utils/',
                '**/*.d.ts',
                '**/*.config.*',
                'src/main.tsx',
                'src/vite-env.d.ts'
            ],
            thresholds: {
                global: {
                    branches: 70,
                    functions: 70,
                    lines: 70,
                    statements: 70
                }
            }
        },

        // Performance optimization
        pool: 'threads',
        poolOptions: {
            threads: {
                singleThread: false,
                // Cap de workers: con el default (un hilo por CPU) jsdom + MSW +
                // 170+ archivos se sobre-suscriben bajo Windows y los tests
                // asincrónicos se degradan >10x, expirando testTimeout sin que
                // haya un bug real (verificado: 907/907 en verde y ~15% más
                // rápido con 5 workers que con el default).
                maxThreads: 5,
                minThreads: 5
            }
        }
    },

    // Path resolution for tests
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            '@shared': path.resolve(__dirname, '../../packages/shared/src'),
            '@nexia/shared': path.resolve(__dirname, '../../packages/shared/src'),
            'virtual:pwa-register/react': path.resolve(
                __dirname,
                './src/test-utils/mocks/pwaRegisterReact.ts'
            ),
        },
    },

    // Define for test environment
    define: {
        'process.env.NODE_ENV': '"test"'
    }
})