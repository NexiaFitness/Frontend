/**
 * sessionEditorPieces.test.tsx — Parte alta de Crear y Editar sesión: celdas, avisos, datos y textos.
 */

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { SessionDayGoals } from "@nexia/shared/training/sessionDayGoals";
import { NexiaGoalTile } from "@/components/ui/surface/NexiaGoalTile";
import { NEXIA_DONE_SURFACE } from "@/components/ui/surface/nexiaGoalTilePresentation";
import { SessionDataCard } from "../SessionDataCard";
import { SessionDayGoalsCard, type SessionDayGoalsCardProps } from "../SessionDayGoalsCard";
import { SessionDayNotice, type SessionDayNoticeProps } from "../SessionDayNotice";
import { SessionLoadMeters } from "../SessionLoadMeters";
import {
    blockLoadAction,
    buildDataSummary,
    buildEditorContextLine,
    formatBlockSpan,
    SESSION_EDITOR_COPY,
    sessionLoadNote,
    standaloneContextLine,
} from "../sessionEditorPresentation";
import type { SessionEditorForm } from "../sessionEditorTypes";

const FORM: SessionEditorForm = {
    sessionName: "Fuerza máxima",
    sessionDate: "2026-12-29",
    sessionTime: "",
    sessionType: "strength",
    plannedDuration: "60",
    plannedVolume: "5",
    plannedIntensity: "5",
    notes: "",
};

const GOALS: SessionDayGoals = {
    patterns: [
        { id: 1, name: "sentadilla", isCovered: true },
        { id: 2, name: "empuje horizontal", isCovered: false },
    ],
    coveredPatterns: 1,
    patternsCoverageKnown: true,
    muscles: [
        { id: 1, name: "Pectorales", doneSets: 2, targetSets: 3, fillPct: 66, isDone: false, covered: null },
        { id: 2, name: "Dorsales", doneSets: 0, targetSets: 3, fillPct: 0, isDone: false, covered: null },
        { id: 3, name: "Cuádriceps", doneSets: 4, targetSets: 3, fillPct: 100, isDone: true, covered: null },
    ],
    extras: [{ id: 9, name: "Tríceps", sets: 1.5, kind: "support" }],
    hasTargets: true,
    weekShortfall: null,
    weekAboveUsual: null,
};

function renderGoals(patch: Partial<SessionDayGoalsCardProps> = {}) {
    return render(
        <SessionDayGoalsCard
            sessionDate="2026-12-29"
            followsPlan
            hasPhase
            goals={GOALS}
            volumeNotes={null}
            qualities={[]}
            injuries={null}
            isLoading={false}
            isError={false}
            onRetry={vi.fn()}
            load={<div>carga</div>}
            {...patch}
        />,
    );
}

describe("NexiaGoalTile", () => {
    it("se rellena al avanzar y solo es verde entera al cumplirse", () => {
        const { container, rerender } = render(
            <NexiaGoalTile label="Pectorales" state="pending" value="2/3" fillPct={66} statusText="2 de 3 series" />,
        );
        const tile = () => container.querySelector("li")!;
        expect(tile().querySelector<HTMLElement>("[style]")?.style.width).toBe("66%");
        expect(tile()).not.toHaveClass(...NEXIA_DONE_SURFACE.split(" "));

        rerender(<NexiaGoalTile label="Pectorales" state="done" value="3/3" fillPct={100} statusText="3 de 3 series" />);
        expect(tile().querySelector("[style]")).toBeNull();
        expect(tile()).toHaveClass(...NEXIA_DONE_SURFACE.split(" "));
    });

    it("es informativa: el tick está siempre y no hay nada que pulsar", () => {
        const { container } = render(<NexiaGoalTile label="Sentadilla" state="pending" check statusText="falta" />);
        expect(container.querySelector("svg")).toBeInTheDocument();
        expect(screen.queryByRole("button")).toBeNull();
        expect(container.querySelector("li")?.className).not.toMatch(/hover:|cursor-pointer/);
    });
});

describe("SessionDayGoalsCard", () => {
    it("enseña los músculos con objetivo, también a cero, y cuenta los patrones", () => {
        renderGoals();
        expect(screen.getByRole("heading", { name: "Qué toca el martes 29" })).toBeInTheDocument();
        expect(screen.getByText("1 de 2")).toBeInTheDocument();
        expect(screen.getByText("0/3")).toBeInTheDocument();
        // Pasarse no es un aviso: la casilla está hecha, sin nota ni ámbar.
        const over = screen.getByText("4/3").closest("li")!;
        expect(over).toHaveClass(...NEXIA_DONE_SURFACE.split(" "));
        expect(over).toHaveTextContent("Cuádriceps4/3: 4 de 3 series");
        expect(screen.getByText(/Apoyo: Tríceps 1,5/)).toBeInTheDocument();
    });

    it("un músculo ya cubierto sigue en su casilla y dice por qué", () => {
        const done = { ...GOALS.muscles[1], targetSets: null, isDone: true, covered: "week_complete" as const };
        const other = { ...done, id: 4, name: "Glúteo mayor", doneSets: 2, covered: "other_session_today" as const };
        renderGoals({ goals: { ...GOALS, muscles: [done, other] } });
        const [first, second] = screen.getAllByRole("listitem").slice(-2);
        expect(first).toHaveTextContent("Dorsales: hechoSemana completa");
        expect(second).toHaveTextContent("Glúteo mayor2: 2 seriesYa está en la otra sesión de hoy");
        expect(first).toHaveClass(...NEXIA_DONE_SURFACE.split(" "));
    });

    it("lo que falta en la semana es una sola frase, no un aviso por casilla", () => {
        const sentence = "Con lo que hay puesto, Pectorales se queda en 2 de 9 series esta semana.";
        const above = "Con esta sesión, Pectorales llega a 24 series esta semana. Para su nivel, lo habitual es hasta 18.";
        renderGoals({ goals: { ...GOALS, weekShortfall: sentence, weekAboveUsual: above } });
        for (const text of [sentence, above]) {
            expect(screen.getByText(text)).toHaveClass("text-muted-foreground");
        }
        expect(screen.queryByText(/Último día|Semana completa|quedan/)).toBeNull();
    });

    it("fuera del plan no habla de lo que toca ni de patrones", () => {
        renderGoals({
            followsPlan: false,
            hasPhase: false,
            goals: {
                ...GOALS,
                patterns: [],
                hasTargets: false,
                muscles: [{ ...GOALS.muscles[0], targetSets: null, fillPct: 0 }],
            },
        });
        expect(screen.getByRole("heading", { name: "Sesión del martes 29" })).toBeInTheDocument();
        expect(screen.queryByText(SESSION_EDITOR_COPY.patterns)).toBeNull();
        expect(screen.getByText(SESSION_EDITOR_COPY.musclesUnitFree)).toBeInTheDocument();
        expect(screen.queryByText("2/3")).toBeNull();
    });

    it("si falla el cálculo deja reintentar", () => {
        const onRetry = vi.fn();
        renderGoals({ isError: true, onRetry });
        fireEvent.click(screen.getByRole("button", { name: SESSION_EDITOR_COPY.retry }));
        expect(onRetry).toHaveBeenCalledOnce();
    });

    it("sin respuesta del borrador no dice que el patrón falte", () => {
        renderGoals({
            isLoading: true,
            goals: {
                ...GOALS,
                patterns: GOALS.patterns.map((pattern) => ({ ...pattern, isCovered: false })),
                coveredPatterns: 0,
                patternsCoverageKnown: false,
            },
        });
        expect(screen.getByText(SESSION_EDITOR_COPY.loadingGoals)).toBeInTheDocument();
        expect(screen.getByText("sentadilla")).toBeInTheDocument();
        expect(screen.queryByText("falta")).toBeNull();
        expect(screen.queryByText("0 de 2")).toBeNull();
        expect(screen.getAllByText(`: ${SESSION_EDITOR_COPY.patternsPending}`)).toHaveLength(2);
    });
});

describe("SessionDayNotice", () => {
    const base: SessionDayNoticeProps = {
        isStandalone: true,
        activePlanName: null,
        phaseAlert: null,
        structureGap: null,
        onCreatePlan: vi.fn(),
        onConfigureWeek: vi.fn(),
    };

    it("fuera del plan un día con plan: avisa y deja pasarla", () => {
        const onMoveToPlan = vi.fn();
        render(<SessionDayNotice {...base} activePlanName="Plan Diana" onMoveToPlan={onMoveToPlan} />);
        expect(screen.getByText(SESSION_EDITOR_COPY.standaloneTitle)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: SESSION_EDITOR_COPY.moveToPlan }));
        expect(onMoveToPlan).toHaveBeenCalledOnce();
    });

    it("al editar solo informa: el servidor no deja cambiar el plan", () => {
        render(<SessionDayNotice {...base} activePlanName="Plan Diana" />);
        expect(screen.getByText(SESSION_EDITOR_COPY.standaloneTitle)).toBeInTheDocument();
        expect(screen.queryByRole("button")).toBeNull();
    });

    it("sin plan ese día ofrece crearlo", () => {
        const onCreatePlan = vi.fn();
        render(<SessionDayNotice {...base} onCreatePlan={onCreatePlan} />);
        fireEvent.click(screen.getByRole("button", { name: SESSION_EDITOR_COPY.createPlan }));
        expect(onCreatePlan).toHaveBeenCalledOnce();
    });

    it("día libre: informa y deja ver la semana", () => {
        const onConfigureWeek = vi.fn();
        render(
            <SessionDayNotice
                {...base}
                isStandalone={false}
                structureGap={{
                    show: true,
                    tone: "info",
                    message: "Este día no toca entrenar",
                    detail: "Puedes montarla igualmente.",
                    cta: "Ver la semana",
                    configurePath: "/semana",
                }}
                onConfigureWeek={onConfigureWeek}
            />,
        );
        expect(screen.getByTestId("session-day-structure-gap")).toHaveAttribute("role", "status");
        fireEvent.click(screen.getByRole("button", { name: "Ver la semana" }));
        expect(onConfigureWeek).toHaveBeenCalledWith("/semana");
    });

    it("dentro del plan y sin nada que avisar no pinta nada", () => {
        const { container } = render(<SessionDayNotice {...base} isStandalone={false} />);
        expect(container).toBeEmptyDOMElement();
    });
});

describe("SessionDataCard", () => {
    const types = [{ value: "strength", label: "Fuerza" }];

    it("en móvil resume los datos y se despliega", () => {
        render(<SessionDataCard form={FORM} types={types} errors={{}} onChange={vi.fn()} onNameChange={vi.fn()} />);
        const toggle = screen.getByRole("button", { name: /Editar/ });
        expect(toggle).toHaveTextContent("29 dic · Sin hora · Fuerza · 60 min");
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        fireEvent.click(toggle);
        expect(toggle).toHaveAttribute("aria-expanded", "true");
    });

    it("un error abre los campos para que se vea", () => {
        render(
            <SessionDataCard
                form={FORM}
                types={types}
                errors={{ sessionDate: "La fecha es obligatoria" }}
                onChange={vi.fn()}
                onNameChange={vi.fn()}
            />,
        );
        expect(screen.getByRole("button", { name: /Cerrar/ })).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByText("La fecha es obligatoria")).toBeInTheDocument();
    });
});

describe("SessionLoadMeters", () => {
    const base = { note: null, reference: { volume: 5, intensity: 5 }, onChange: vi.fn() };

    it("si la carga no es la del bloque deja volver a ella", () => {
        const onUseBlockLoad = vi.fn();
        render(<SessionLoadMeters {...base} volume={8} intensity={5} onUseBlockLoad={onUseBlockLoad} />);
        fireEvent.click(screen.getByRole("button", { name: "Usar la del bloque: 5 y 5" }));
        expect(onUseBlockLoad).toHaveBeenCalledOnce();
    });

    it("si coincide o no hay bloque no ofrece nada", () => {
        expect(blockLoadAction(5, 5, base.reference)).toBeNull();
        expect(blockLoadAction(8, 5, null)).toBeNull();
    });
});

describe("textos", () => {
    it("la cabecera de una sesión sin plan distingue si ese día hay plan", () => {
        expect(standaloneContextLine("Plan Diana")).toBe("Fuera del plan");
        expect(standaloneContextLine(null)).toBe("Sin plan en esta fecha");
        expect(standaloneContextLine(undefined)).toBe("Sesión suelta");
    });

    it("bloque del mismo mes y de dos meses", () => {
        expect(formatBlockSpan("2026-12-21", "2026-12-31")).toBe("del 21 al 31 dic");
        expect(formatBlockSpan("2026-11-28", "2026-12-11")).toBe("del 28 nov al 11 dic");
    });

    it("la línea de contexto lleva plan, bloque y semana", () => {
        const rec = {
            period_block_name: "Fase 1",
            period_block_start_date: "2026-12-02",
            period_block_end_date: "2026-12-08",
        } as never;
        // Un bloque de 7 días es una semana, aunque empiece en miércoles.
        expect(buildEditorContextLine("Plan Diana", rec, "2026-12-02")).toBe(
            "Plan Diana · Fase 1 del 2 al 8 dic · Semana 1 de 1",
        );
        expect(buildEditorContextLine("Plan Diana", null, "2026-12-02")).toBe("Plan Diana");
    });

    it("el resumen omite la duración vacía", () => {
        expect(buildDataSummary("2026-12-29", "10:30", "Fuerza", "")).toBe("29 dic · 10:30 · Fuerza");
    });

    it("dice de dónde sale la carga", () => {
        const base = { volume: 5, intensity: 5, isSaved: true, isTouched: false, source: "profile" as const };
        const reference = { volume: 5, intensity: 5 } as never;
        expect(sessionLoadNote({ ...base, reference })).toBe(SESSION_EDITOR_COPY.loadFromBlock);
        expect(sessionLoadNote({ ...base, volume: 7, isTouched: true, reference })).toBeNull();
        expect(sessionLoadNote({ ...base, reference: null })).toBe(SESSION_EDITOR_COPY.loadFromProfile);
        expect(sessionLoadNote({ ...base, isSaved: false, reference: null })).toBe(SESSION_EDITOR_COPY.loadNotSaved);
    });
});
