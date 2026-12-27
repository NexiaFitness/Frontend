/**
 * trainingSessionStatusPresentation.ts — Color del estado de una sesión.
 *
 * Contexto: el nombre sale de shared (trainingSessionStatusLabel). Aquí solo los
 * tonos, comunes a la lista, la ficha, el detalle y la revisión.
 *
 * @author Frontend Team
 * @since v10.4.2
 */

import type { TrainingSessionDisplayStatus } from "@nexia/shared";

export const TRAINING_SESSION_STATUS_BADGE =
    "inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold";

interface StatusTone {
    dot: string;
    badge: string;
}

const PRIMARY: StatusTone = {
    dot: "bg-primary shadow-[0_0_6px_hsl(var(--primary)/0.55)]",
    badge: "border-primary/30 bg-primary/10 text-primary",
};
const WARNING: StatusTone = {
    dot: "bg-warning shadow-[0_0_6px_hsl(var(--warning)/0.55)]",
    badge: "border-warning/30 bg-warning/10 text-warning",
};
const QUIET: StatusTone = {
    dot: "bg-muted-foreground",
    badge: "border-border bg-muted/30 text-muted-foreground",
};

export const TRAINING_SESSION_STATUS_TONE: Record<TrainingSessionDisplayStatus, StatusTone> = {
    planned: PRIMARY,
    started: WARNING,
    completed: {
        dot: "bg-success shadow-[0_0_6px_hsl(var(--success)/0.55)]",
        badge: "border-success/30 bg-success/10 text-success",
    },
    skipped: QUIET,
    modified: PRIMARY,
    cancelled: {
        dot: "bg-destructive shadow-[0_0_6px_hsl(var(--destructive)/0.55)]",
        badge: "border-destructive/30 bg-destructive/10 text-destructive",
    },
    archived: QUIET,
};
