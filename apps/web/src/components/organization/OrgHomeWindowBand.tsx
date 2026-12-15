/**
 * OrgHomeWindowBand.tsx — Banda de la ventana cerrada, bajo la cabecera de Inicio.
 */

import { Link } from "react-router-dom";
import type { OrgWindow } from "@nexia/shared";
import { ORG_PORTAL_HEADER_LINK, ORG_PORTAL_META } from "./organizationPortalPresentation";
import {
    ORG_WINDOW_LINK,
    ORG_WINDOW_TITLE,
    windowFigures,
    windowRangeLabel,
} from "./orgWindowCopy";

export function OrgHomeWindowBand({ row, to }: { row: OrgWindow; to: string }) {
    const range = windowRangeLabel(row.start, row.end);
    const [compliance, satisfaction] = windowFigures(row);
    return (
        <section
            aria-label={ORG_WINDOW_TITLE}
            className="flex flex-wrap items-baseline gap-x-8 gap-y-2 rounded-xl border border-border bg-card/40 px-5 py-3"
        >
            <span className="flex flex-col gap-0.5">
                <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                    {ORG_WINDOW_TITLE}
                </span>
                {range != null ? <span className={ORG_PORTAL_META}>{range}</span> : null}
            </span>
            {[compliance, satisfaction].map((figure) =>
                figure == null ? null : (
                    <span key={figure.label} className="flex flex-wrap items-baseline gap-2">
                        <span className={ORG_PORTAL_META}>{figure.label}</span>
                        <span className="text-xl font-semibold text-foreground">{figure.value}</span>
                        {figure.meta != null ? <span className={ORG_PORTAL_META}>{figure.meta}</span> : null}
                    </span>
                ),
            )}
            <Link to={to} className={`${ORG_PORTAL_HEADER_LINK} ml-auto`}>
                {ORG_WINDOW_LINK}
            </Link>
        </section>
    );
}
