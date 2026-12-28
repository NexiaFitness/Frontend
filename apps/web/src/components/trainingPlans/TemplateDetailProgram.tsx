/**
 * TemplateDetailProgram.tsx — Semanas y sesiones en la ficha de la plantilla.
 *
 * Contexto: la ficha antes solo enseñaba metadatos. Reutiliza la lista del editor,
 * sin borrar: para cambiar el programa se entra en Editar programa.
 */

import React from "react";
import { ChevronRight } from "lucide-react";
import type { TemplateProgramSessionListItem } from "@nexia/shared/types/templateProgram";
import {
    TEMPLATE_EDITOR_COPY,
    TEMPLATE_EDITOR_SECTION,
    TEMPLATE_EDITOR_SECTION_HEAD,
    TEMPLATE_EDITOR_SESSION_CHEVRON,
    TEMPLATE_EDITOR_SESSION_LIST_ITEM,
    TEMPLATE_EDITOR_SESSION_MAIN,
    TEMPLATE_EDITOR_SESSION_META,
    TEMPLATE_EDITOR_SESSION_ROW,
    TEMPLATE_EDITOR_SESSION_TITLE,
    TEMPLATE_EDITOR_TIMELINE_STACK,
    TEMPLATE_EDITOR_WEEK_GROUP,
    TEMPLATE_EDITOR_WEEK_HEADER,
    TEMPLATE_EDITOR_WEEK_LIST,
    displayTemplateSessionSubtitle,
    displayTemplateSessionTitle,
    listTemplateProgramWeeks,
} from "./templateEditorPresentation";

export const TemplateDetailProgram: React.FC<{
    sessions: TemplateProgramSessionListItem[];
    weekCount: number | null | undefined;
    isLoading: boolean;
    isError: boolean;
    onOpenSession: (sessionId: number) => void;
}> = ({ sessions, weekCount, isLoading, isError, onOpenSession }) => {
    const weeks = listTemplateProgramWeeks(sessions, weekCount);

    return (
        <section className={TEMPLATE_EDITOR_SECTION} aria-label="Programa">
            <div className={TEMPLATE_EDITOR_SECTION_HEAD}>
                <p className="text-sm font-semibold text-foreground">Programa</p>
            </div>
            {isLoading ? (
                <p className="text-sm text-muted-foreground">Cargando el programa…</p>
            ) : null}
            {isError ? (
                <p className="text-sm text-destructive">No se pudo cargar el programa.</p>
            ) : null}
            {!isLoading && !isError && weeks.length === 0 ? (
                <p className="text-sm text-muted-foreground">Esta plantilla aún no tiene semanas.</p>
            ) : null}
            {!isLoading && !isError && weeks.length > 0 ? (
                <div className={TEMPLATE_EDITOR_TIMELINE_STACK}>
                    {weeks.map(({ week, sessions: weekSessions }) => (
                        <div key={week} className={TEMPLATE_EDITOR_WEEK_GROUP}>
                            <h3 className={TEMPLATE_EDITOR_WEEK_HEADER}>
                                {TEMPLATE_EDITOR_COPY.weekLabel(week)}
                            </h3>
                            {weekSessions.length === 0 ? (
                                <p className="text-sm text-muted-foreground">Sin sesiones</p>
                            ) : (
                                <ul className={TEMPLATE_EDITOR_WEEK_LIST}>
                                    {weekSessions.map((session) => {
                                        const title = displayTemplateSessionTitle(session);
                                        return (
                                            <li
                                                key={session.id}
                                                className={TEMPLATE_EDITOR_SESSION_LIST_ITEM}
                                            >
                                                <button
                                                    type="button"
                                                    className={TEMPLATE_EDITOR_SESSION_ROW}
                                                    onClick={() => onOpenSession(session.id)}
                                                    aria-label={TEMPLATE_EDITOR_COPY.sessionEditAria(
                                                        title,
                                                    )}
                                                >
                                                    <div className={TEMPLATE_EDITOR_SESSION_MAIN}>
                                                        <p className={TEMPLATE_EDITOR_SESSION_TITLE}>
                                                            {title}
                                                        </p>
                                                        <p className={TEMPLATE_EDITOR_SESSION_META}>
                                                            {displayTemplateSessionSubtitle(session)}
                                                        </p>
                                                    </div>
                                                    <ChevronRight
                                                        className={TEMPLATE_EDITOR_SESSION_CHEVRON}
                                                        aria-hidden
                                                    />
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>
            ) : null}
        </section>
    );
};
