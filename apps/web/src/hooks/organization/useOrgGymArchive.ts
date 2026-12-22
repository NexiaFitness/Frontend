/**
 * useOrgGymArchive.ts — Archiva un centro; si tiene clientes, los pasa antes a otro (C4).
 * Contexto: los clientes del centro se leen solo cuando se pide moverlos.
 * Notas de mantenimiento: tras moverlos se vuelve a la confirmación. El servidor comprueba de
 * nuevo que no quede nadie y su texto es el que se pinta.
 */

import { useMemo, useState } from "react";
import {
    splitServiceRoster,
    useArchiveOrgGymMutation,
    useGetOrgSupervisionRosterQuery,
    type OrgGymSummary,
} from "@nexia/shared";
import { ORG_GYM_ARCHIVE_FAILED } from "@/components/organization/organizationPortalPresentation";
import { ORG_GYM_ARCHIVE_ROSTER_FAILED } from "@/components/organization/orgGymArchivePresentation";
import { transferPersonOf } from "@/components/organization/orgSupervisionList";
import { orgSupervisionQuery } from "./orgSupervisionScope";
import { readOrgApiError } from "./useOrgGymForm";
import { useOrgCompany } from "./useOrgCompany";

export function useOrgGymArchive() {
    const { activeOrgId } = useOrgCompany();
    const [target, setTarget] = useState<OrgGymSummary | null>(null);
    const [moving, setMoving] = useState(false);
    const [archive, archiveState] = useArchiveOrgGymMutation();
    const roster = useGetOrgSupervisionRosterQuery(orgSupervisionQuery(activeOrgId ?? 0, target?.id ?? null), {
        skip: !moving || activeOrgId == null || target == null,
    });
    const people = useMemo(
        () =>
            moving && roster.currentData != null
                ? splitServiceRoster(roster.currentData.rows).inService.map(transferPersonOf)
                : null,
        [moving, roster.currentData],
    );

    const close = () => {
        setTarget(null);
        setMoving(false);
        archiveState.reset();
    };

    const confirm = async () => {
        if (
            activeOrgId == null ||
            target == null ||
            target.client_count > 0 ||
            archiveState.isLoading
        ) {
            return;
        }
        try {
            await archive({ orgId: activeOrgId, gymId: target.id }).unwrap();
            close();
        } catch {
            // Error shown in modal.
        }
    };

    const failed = archiveState.isError
        ? readOrgApiError(archiveState.error, ORG_GYM_ARCHIVE_FAILED)
        : moving && roster.isError
          ? ORG_GYM_ARCHIVE_ROSTER_FAILED
          : null;

    return {
        target,
        open: target != null,
        sending: archiveState.isLoading,
        error: failed,
        /** Los clientes del centro, mientras se eligen centro y entrenador. */
        people,
        readingClients: moving && roster.isFetching,
        openArchive: (gym: OrgGymSummary) => {
            archiveState.reset();
            setMoving(false);
            setTarget(gym);
        },
        moveClients: () => {
            if (moving && roster.isError) void roster.refetch();
            setMoving(true);
        },
        cancelMove: () => setMoving(false),
        moved: () => {
            setMoving(false);
            setTarget((gym) => (gym == null ? null : { ...gym, client_count: 0 }));
        },
        close,
        confirm,
    };
}
