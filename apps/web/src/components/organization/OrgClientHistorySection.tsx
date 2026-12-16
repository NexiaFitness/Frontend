/**
 * OrgClientHistorySection.tsx — Sección plegable en móvil de la ficha cliente (F5).
 */

import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { ORG_CLIENT_HISTORY_META, ORG_CLIENT_HISTORY_SECTION_TITLE } from "./orgClientHistoryPresentation";
import { ORG_PORTAL_SECTION } from "./organizationPortalPresentation";

export function OrgClientHistorySection({
    id,
    title,
    open,
    onOpenChange,
    summary,
    children,
    collapsible,
}: {
    id: string;
    title: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    summary?: string;
    children: React.ReactNode;
    collapsible: boolean;
}) {
    const titleId = `${id}-title`;
    const bodyId = `${id}-body`;
    const expanded = !collapsible || open;

    return (
        <section className={ORG_PORTAL_SECTION} aria-labelledby={titleId}>
            {collapsible ? (
                <button
                    type="button"
                    className="flex min-h-touch w-full items-center gap-2 text-left"
                    aria-expanded={open}
                    aria-controls={bodyId}
                    onClick={() => onOpenChange(!open)}
                >
                    <h2 id={titleId} className={ORG_CLIENT_HISTORY_SECTION_TITLE}>
                        {title}
                    </h2>
                    {summary && !open ? (
                        <span className={cn(ORG_CLIENT_HISTORY_META, "min-w-0 flex-1 truncate")}>
                            {summary}
                        </span>
                    ) : null}
                    <ChevronDown
                        aria-hidden="true"
                        className={cn(
                            "ml-auto size-4 shrink-0 text-muted-foreground motion-reduce:transition-none motion-safe:transition-transform motion-safe:duration-200",
                            open && "rotate-180",
                        )}
                    />
                </button>
            ) : (
                <h2 id={titleId} className={ORG_CLIENT_HISTORY_SECTION_TITLE}>
                    {title}
                </h2>
            )}
            {expanded ? (
                <div id={bodyId} className={collapsible ? "mt-3" : undefined}>
                    {children}
                </div>
            ) : null}
        </section>
    );
}