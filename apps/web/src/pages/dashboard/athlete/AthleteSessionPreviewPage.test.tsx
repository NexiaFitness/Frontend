import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { useAthleteSessionLog } from "@/hooks/athlete/useAthleteSessionLog";
import { AthleteSessionPreviewPage } from "./AthleteSessionPreviewPage";

const navigate = vi.fn();
const submit = vi.fn();
const showToast = vi.fn();

const previewSessionMock = vi.hoisted(() => ({
    status: "planned" as "planned" | "completed",
}));

const sessionLogMock = vi.hoisted(() => ({
    logMode: false,
    pendingBlockCount: 0,
    logBlocks: [] as {
        sessionBlockId: number;
        status: string;
        hasRegisterableSteps: boolean;
    }[],
    registrationEditable: false,
    registrationSyncBlocked: false,
    syncRejected: false,
    canSendWithoutEffort: false,
}));

vi.mock("react-router-dom", async () => {
    const actual = await vi.importActual<typeof import("react-router-dom")>(
        "react-router-dom"
    );
    return {
        ...actual,
        useNavigate: () => navigate,
        useParams: () => ({ id: "42" }),
    };
});

vi.mock("@/hooks/athlete/useWellbeingCheckIn", () => ({
    useWellbeingCheckIn: () => ({ submit, isLoading: false }),
}));

vi.mock("@/components/ui/feedback", async () => {
    const actual = await vi.importActual<typeof import("@/components/ui/feedback")>(
        "@/components/ui/feedback"
    );
    return {
        ...actual,
        useToast: () => ({ showToast }),
    };
});

vi.mock("@nexia/shared/hooks/athlete/useAthleteContext", () => ({
    useAthleteContext: () => ({ clientId: 7 }),
}));

vi.mock("@nexia/shared/api/trainingSessionsApi", () => ({
    useGetTrainingSessionQuery: () => ({
        data: {
            id: 42,
            status: previewSessionMock.status,
            session_name: "QA Preview",
            notes: null,
            session_date: "2026-10-05",
            planned_volume: 8,
            planned_intensity: 3,
        },
        isLoading: false,
        isError: false,
        refetch: vi.fn(),
    }),
    useGetWellbeingCheckInQuery: () => ({
        data: undefined,
        isFetching: false,
    }),
}));

vi.mock("@nexia/shared/hooks/sessionProgramming", () => ({
    useSessionStructureView: () => ({
        view: {
            blocks: [{ blockId: 1, blockTypeName: "Fuerza", groups: [] }],
            totalExercises: 2,
            totalSets: 4,
        },
        isLoading: false,
    }),
}));

vi.mock("@nexia/shared/api/clientsApi", () => ({
    useGetClientFeedbackQuery: () => ({ data: [] }),
}));

vi.mock("@nexia/shared/api/trainingPlansApi", () => ({
    useGetTrainingPlanQuery: () => ({ data: undefined }),
}));

vi.mock("@nexia/shared/api/athleteApi", () => ({
    useGetAthleteExerciseLastPerformanceQuery: () => ({
        data: undefined,
        isFetching: false,
        isError: false,
    }),
    useGetAthleteRunProgressQuery: () => ({
        data: undefined,
        isFetching: false,
    }),
}));

vi.mock("@/hooks/athlete/useAthleteInjuries", () => ({
    useAthleteInjuries: () => ({ activeInjuries: [], isLoading: false }),
}));

vi.mock("@/hooks/athlete/useAthleteSessionInjuryAlerts", () => ({
    useAthleteSessionInjuryAlerts: () => ({
        conflicts: [],
        conflictByExerciseId: {},
        isChecking: false,
    }),
}));

vi.mock("@/hooks/athlete/useAthleteSessionLoads", () => ({
    useAthleteSessionLoads: () => ({ loads: [], previousSession: null }),
}));

vi.mock("@/hooks/useMediaQuery", () => ({
    useIsAthleteDesktopLayout: () => false,
}));

// Mismas claves que el hook real (satisfies): si el hook gana un campo, el test no
// compila en lugar de quedarse en estado de carga (pasó con registrationKnown, 7d633d5).
vi.mock("@/hooks/athlete/useAthleteSessionLog", () => ({
    useAthleteSessionLog: () => ({
        logMode: sessionLogMock.logMode,
        enterLogMode: vi.fn(),
        exitLogMode: vi.fn(),
        logBlocks: sessionLogMock.logBlocks,
        pendingBlockCount: sessionLogMock.pendingBlockCount,
        progressPendingStepCount: 0,
        isProgressLoading: false,
        isProgressError: false,
        // Progreso ya cargado: la página deja de mostrar el esqueleto de carga.
        registrationKnown: true,
        hasProgressSnapshot: true,
        blockSheetState: null,
        isOnline: true,
        syncPendingCount: 0,
        syncRejected: sessionLogMock.syncRejected,
        canSendWithoutEffort: sessionLogMock.canSendWithoutEffort,
        registrationSyncBlocked: sessionLogMock.registrationSyncBlocked,
        retrySync: vi.fn(),
        sendPendingWithoutEffort: vi.fn(),
        discardRejectedSync: vi.fn(),
        rejectedWorkLabels: [],
        activeBlock: null,
        blockDraft: null,
        setBlockDraft: vi.fn(),
        openBlock: vi.fn(),
        closeBlock: vi.fn(),
        saveActiveBlock: vi.fn(),
        markBlockNotPerformed: vi.fn(),
        saveError: null,
        isSavingBlock: false,
        registrationEditable: sessionLogMock.registrationEditable,
        forceCompleteSession: vi.fn().mockResolvedValue(true),
        completeSessionIfReady: vi.fn(),
        refetchProgress: vi.fn(),
    }) satisfies Record<keyof ReturnType<typeof useAthleteSessionLog>, unknown>,
}));

function renderPage() {
    return render(
        <MemoryRouter>
            <AthleteSessionPreviewPage />
        </MemoryRouter>
    );
}

beforeEach(() => {
    navigate.mockClear();
    submit.mockClear();
    showToast.mockClear();
    vi.restoreAllMocks();
    previewSessionMock.status = "planned";
    sessionLogMock.logMode = false;
    sessionLogMock.pendingBlockCount = 0;
    sessionLogMock.logBlocks = [];
    sessionLogMock.registrationEditable = true;
    sessionLogMock.registrationSyncBlocked = false;
    sessionLogMock.syncRejected = false;
    sessionLogMock.canSendWithoutEffort = false;
});

describe("AthleteSessionPreviewPage wellbeing (B7)", () => {

    it("Omitir navega al run sin llamar a la API", () => {
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: /Empezar entrenamiento/i }));
        fireEvent.click(screen.getByRole("button", { name: /^Omitir$/i }));

        expect(submit).not.toHaveBeenCalled();
        expect(navigate).toHaveBeenCalledWith("/dashboard/sessions/42/run", {
            state: null,
        });
    });

    it("si el check-in falla, muestra aviso y navega igual", async () => {
        submit.mockResolvedValueOnce("failed");
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: /Empezar entrenamiento/i }));
        const energyGroup = screen.getByRole("radiogroup", {
            name: /Nivel de energía/i,
            hidden: true,
        });
        fireEvent.click(energyGroup.querySelectorAll("button")[0]!);
        fireEvent.click(
            screen.getAllByRole("button", { name: /Empezar entrenamiento/i })[1]!
        );

        await waitFor(() => {
            expect(submit).toHaveBeenCalledWith(1);
        });
        expect(showToast).toHaveBeenCalledWith(
            "warning",
            expect.stringContaining("No se pudo guardar")
        );
        expect(navigate).toHaveBeenCalledWith("/dashboard/sessions/42/run", {
            state: null,
        });
    });

    it("si guarda, navega sin aviso", async () => {
        submit.mockResolvedValueOnce("saved");
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: /Empezar entrenamiento/i }));
        const energyGroup = screen.getByRole("radiogroup", {
            name: /Nivel de energía/i,
            hidden: true,
        });
        fireEvent.click(energyGroup.querySelectorAll("button")[1]!);
        fireEvent.click(
            screen.getAllByRole("button", { name: /Empezar entrenamiento/i })[1]!
        );

        await waitFor(() => {
            expect(submit).toHaveBeenCalledWith(2);
        });
        expect(showToast).not.toHaveBeenCalled();
        expect(navigate).toHaveBeenCalledWith("/dashboard/sessions/42/run", {
            state: null,
        });
    });
});

describe("AthleteSessionPreviewPage Volver", () => {
    it("sin historial lleva a la lista de sesiones", () => {
        vi.spyOn(window.history, "state", "get").mockReturnValue({ idx: 0 });
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: /^Volver$/i }));
        expect(navigate).toHaveBeenCalledWith("/dashboard/sessions", { replace: true });
    });
});

describe("AthleteSessionPreviewPage planned load (AGENDA spec)", () => {
    it("muestra barritas VOL/INT en la cabecera de la sesión", () => {
        renderPage();
        expect(
            screen.getByRole("button", { name: /Volumen 8 de 10, intensidad 3 de 10/i })
        ).toBeInTheDocument();
    });
});

describe("AthleteSessionPreviewPage registro FE-9", () => {
    it("registro cerrado: lo dice y no ofrece empezar", () => {
        sessionLogMock.registrationEditable = false;
        renderPage();
        expect(screen.getByText("Registro cerrado")).toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: /Empezar entrenamiento/i })
        ).not.toBeInTheDocument();
    });

    it("si la cola fue rechazada, un solo aviso y sin enviar sin esfuerzo si no hay esfuerzo inválido", () => {
        sessionLogMock.syncRejected = true;
        sessionLogMock.canSendWithoutEffort = false;
        renderPage();
        expect(screen.getByText("El servidor rechazó un registro")).toBeInTheDocument();
        expect(screen.queryByText("Registro")).not.toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: /Enviar sin esfuerzo/i })
        ).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Reintentar envío/i })).toBeInTheDocument();
    });

    it("si el plazo cerró y se tiró la cola, lo dice", () => {
        sessionLogMock.registrationEditable = false;
        sessionLogMock.registrationSyncBlocked = true;
        renderPage();
        expect(screen.getByText("El plazo de registro ha cerrado")).toBeInTheDocument();
        expect(
            screen.getByText(
                "Lo que estaba solo en el móvil se descartó. Esas series, tiempos o notas no están en el servidor."
            )
        ).toBeInTheDocument();
    });

    it("sesión completada con bloques pendientes muestra Completar registro, no solo feedback", () => {
        previewSessionMock.status = "completed";
        sessionLogMock.logMode = true;
        sessionLogMock.pendingBlockCount = 2;
        sessionLogMock.registrationEditable = true;
        sessionLogMock.logBlocks = [
            { sessionBlockId: 1, status: "registered", hasRegisterableSteps: true },
            { sessionBlockId: 2, status: "pending", hasRegisterableSteps: true },
        ];

        renderPage();

        expect(
            screen.getByRole("button", { name: /Completar registro \(2\)/i })
        ).toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: /Enviar feedback/i })
        ).not.toBeInTheDocument();
    });
});
