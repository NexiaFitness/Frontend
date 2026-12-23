import path from "path";
import { defineConfig } from "vitest/config";

// La app se usa en España. En hora universal (la de CI) un día local nunca cae en el
// anterior y los fallos de fecha no salen. Va antes de crear los workers.
process.env.TZ = "Europe/Madrid";

export default defineConfig({
    test: {
        environment: "node",
        include: ["src/**/*.spec.ts"],
    },
    resolve: {
        alias: {
            "@nexia/shared": path.resolve(__dirname, "src"),
        },
    },
});
