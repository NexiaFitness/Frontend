/**
 * useTrainerHomeEntry.ts — Qué se pinta en /dashboard.
 * Contexto: F1-ALCANCE. Sin empresa y sin Mi espacio hay una frase.
 * Si Mi espacio sigue, se entra ahí. No se enseña el 403 de un puesto que ya no existe.
 * Notas de mantenimiento: el cambio de org es el mismo que el selector.
 * Una lista anterior al token activo no manda a Mi espacio.
 * @author Frontend Team
 * @since 2026-12-05
 */

import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    AUTH_CONFIG,
    baseApi,
    selectActiveOrgId,
    selectOrgRole,
    storage,
    useGetMyOrganizationsQuery,
    useSwitchOrganizationMutation,
} from "@nexia/shared";
import type { RootState } from "@nexia/shared/store";
import {
    membershipListTrustsActiveOrg,
    resolveTrainerHomeEntry,
} from "@/components/organization/orgPortalAccess";
import {
    ORG_CONTEXT_SWITCH_FAILED,
    ORG_NO_COMPANY,
} from "@/components/organization/organizationPortalPresentation";

export type TrainerHomeView = "loading" | "error" | "portal" | "dashboard" | "sentence";

export function useTrainerHomeEntry(): {
    view: TrainerHomeView;
    message: string;
    error: unknown;
    retry: () => void;
} {
    const dispatch = useDispatch();
    const user = useSelector((state: RootState) => state.auth.user);
    const activeOrgId = useSelector(selectActiveOrgId);
    const orgRole = useSelector(selectOrgRole);
    const isTrainer = user?.role === "trainer";
    const { data: organizations, isFetching, isError, refetch, startedTimeStamp, error } =
        useGetMyOrganizationsQuery(undefined, { skip: !isTrainer });
    const [switchOrg] = useSwitchOrganizationMutation();
    const [switchFailed, setSwitchFailed] = useState(false);
    const started = useRef(false);
    const asked = useRef<number | null>(null);
    const seenOrgId = useRef<number | null | undefined>(undefined);
    const activeSince = useRef(0);
    if (seenOrgId.current !== activeOrgId) {
        const firstSeen = seenOrgId.current === undefined;
        seenOrgId.current = activeOrgId;
        activeSince.current = firstSeen ? 0 : Date.now();
    }
    const personal = organizations?.find((organization) => organization.is_personal) ?? null;
    const listTrusted = membershipListTrustsActiveOrg({
        activeOrgId,
        organizations,
        startedTimeStamp,
        isFetching,
        isError,
        activeSince: activeSince.current,
    });
    const entry =
        organizations == null || !listTrusted
            ? null
            : resolveTrainerHomeEntry({
                  userRole: user?.role,
                  orgRole,
                  activeOrgId,
                  organizations,
              });

    useEffect(() => {
        if (!isTrainer || activeOrgId == null || organizations == null || isFetching || isError) return;
        if (organizations.some((organization) => organization.id === activeOrgId)) {
            asked.current = null;
            return;
        }
        if ((startedTimeStamp ?? 0) > activeSince.current) return;
        if (asked.current === activeOrgId) return;
        asked.current = activeOrgId;
        void refetch();
    }, [activeOrgId, isError, isFetching, isTrainer, organizations, refetch, startedTimeStamp]);

    useEffect(() => {
        if (entry !== "personal" || personal == null || started.current || switchFailed) return;
        started.current = true;
        void (async () => {
            try {
                const refresh = await storage.getItem(AUTH_CONFIG.REFRESH_KEY);
                await switchOrg({
                    orgId: personal.id,
                    refresh_token: refresh != null && refresh.length > 0 ? refresh : undefined,
                }).unwrap();
                dispatch(baseApi.util.resetApiState());
            } catch {
                setSwitchFailed(true);
            }
        })();
    }, [dispatch, entry, personal, switchFailed, switchOrg]);

    const retry = () => {
        void refetch();
    };
    if (!isTrainer) return { view: "dashboard", message: "", error: null, retry };
    if (isError) return { view: "error", message: "", error, retry };
    if (switchFailed) {
        return { view: "sentence", message: ORG_CONTEXT_SWITCH_FAILED, error: null, retry };
    }
    if (organizations == null || entry == null || entry === "personal") {
        return { view: "loading", message: "", error: null, retry };
    }
    if (entry === "sentence") return { view: "sentence", message: ORG_NO_COMPANY, error: null, retry };
    return { view: entry, message: "", error: null, retry };
}
