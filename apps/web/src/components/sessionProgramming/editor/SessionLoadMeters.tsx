/**
 * SessionLoadMeters.tsx — Volumen e intensidad de la sesión, con la marca de lo que pide el bloque.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import type { SessionVolumeIntensityBlockReference } from "@nexia/shared/training/sessionVolumeIntensityPrefill";
import { Button } from "@/components/ui/buttons";
import { BlockLevelMeter } from "@/components/trainingPlans/periodization/BlockLevelMeter";
import {
    blockLoadAction,
    SESSION_EDITOR_COPY,
    SESSION_EDITOR_LABEL,
    SESSION_EDITOR_MUTED,
    SESSION_EDITOR_ROW_ACTION,
    SESSION_EDITOR_ROW_HEADER,
} from "./sessionEditorPresentation";
import type { SessionEditorForm } from "./sessionEditorTypes";

export interface SessionLoadMetersProps {
    volume: number;
    intensity: number;
    reference: SessionVolumeIntensityBlockReference | null;
    note: string | null;
    onChange: (patch: Pick<Partial<SessionEditorForm>, "plannedVolume" | "plannedIntensity">) => void;
    /** Deja otra vez la carga del bloque. */
    onUseBlockLoad: () => void;
}

export const SessionLoadMeters: React.FC<SessionLoadMetersProps> = ({
    volume,
    intensity,
    reference,
    note,
    onChange,
    onUseBlockLoad,
}) => {
    const blockAction = blockLoadAction(volume, intensity, reference);
    return (
        <div>
            <div className={SESSION_EDITOR_ROW_HEADER}>
                <h3 className={SESSION_EDITOR_LABEL}>{SESSION_EDITOR_COPY.load}</h3>
                {note ? <span className={SESSION_EDITOR_MUTED}>{note}</span> : null}
                {blockAction ? (
                    <Button
                        type="button"
                        variant="ghost-primary"
                        size="sm"
                        className={SESSION_EDITOR_ROW_ACTION}
                        onClick={onUseBlockLoad}
                    >
                        {blockAction}
                    </Button>
                ) : null}
            </div>
            <BlockLevelMeter
                layout="inline"
                tone="volume"
                prefix={SESSION_EDITOR_COPY.volume}
                level={volume}
                mark={reference?.volume}
                onChange={(level) => onChange({ plannedVolume: String(level) })}
            />
            <BlockLevelMeter
                layout="inline"
                tone="intensity"
                prefix={SESSION_EDITOR_COPY.intensity}
                level={intensity}
                mark={reference?.intensity}
                onChange={(level) => onChange({ plannedIntensity: String(level) })}
            />
        </div>
    );
};
