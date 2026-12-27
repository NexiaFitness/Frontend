/**
 * QualityMixRing.tsx — Reparto de cualidades del bloque en anillo, con su leyenda.
 *
 * Contexto: «Qué toca» del editor de sesión. Lectura rápida; para editar un porcentaje sigue
 * siendo QualityShareBar.
 * Notas de mantenimiento: el color sale del catálogo (getCatalogQualityColor), el mismo que en el
 * resto de la planificación. El anillo es decorativo: los datos se leen en la leyenda.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import {
    QUALITY_MIX_RING,
    QUALITY_MIX_RING_DOT,
    QUALITY_MIX_RING_LEGEND,
    QUALITY_MIX_RING_NAME,
    QUALITY_MIX_RING_PCT,
    QUALITY_MIX_RING_ROOT,
    QUALITY_MIX_RING_ROW,
    QUALITY_MIX_RING_TITLE,
    QUALITY_MIX_RING_TRACK,
    qualityMixRingSegments,
} from "./qualityMixRingPresentation";

export interface QualityMixRingItem {
    slug: string;
    name: string;
    percentage: number;
    colorHex: string;
}

export const QualityMixRing: React.FC<{
    title: string;
    items: readonly QualityMixRingItem[];
    /** Aclaración bajo la leyenda. */
    hint?: string;
}> = ({ title, items, hint }) => (
    <div className={QUALITY_MIX_RING_ROOT}>
        <svg viewBox="0 0 40 40" className={QUALITY_MIX_RING} aria-hidden>
            <circle cx="20" cy="20" r="17" fill="none" strokeWidth="5" className={QUALITY_MIX_RING_TRACK} />
            {qualityMixRingSegments(items).map((segment) => (
                <circle
                    key={segment.slug}
                    cx="20"
                    cy="20"
                    r="17"
                    fill="none"
                    strokeWidth="5"
                    pathLength={100}
                    stroke={segment.colorHex}
                    strokeDasharray={`${segment.length} ${100 - segment.length}`}
                    strokeDashoffset={segment.offset}
                />
            ))}
        </svg>
        <div className="min-w-0">
            <h3 className={QUALITY_MIX_RING_TITLE} title={hint}>
                {title}
            </h3>
            <ul className={QUALITY_MIX_RING_LEGEND}>
                {items.map((item) => (
                    <li key={item.slug} className={QUALITY_MIX_RING_ROW}>
                        <svg viewBox="0 0 10 10" className={QUALITY_MIX_RING_DOT} aria-hidden>
                            <rect width="10" height="10" rx="2.5" fill={item.colorHex} />
                        </svg>
                        <span className={QUALITY_MIX_RING_NAME}>{item.name}</span>
                        <span className={QUALITY_MIX_RING_PCT}>{`${Math.round(item.percentage)} %`}</span>
                    </li>
                ))}
            </ul>
        </div>
    </div>
);
