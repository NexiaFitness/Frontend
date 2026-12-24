/**
 * useOrgContextSwitch.ts — Cambia de contexto y crea una empresa.
 * Contexto: F1-P5b. La caché se vacía antes de fijar el token nuevo: el inicio
 * no debe leer la lista anterior y tomar la empresa nueva por una que ya no existe.
 * switch-org guarda el token. Se vacía otra vez: lo que una pantalla abierta pidió con el
 * token anterior puede responder después, y la renovación por etiquetas no siempre lo alcanza.
 * Notas de mantenimiento: el alta no mueve clientes ni la ficha. La oferta
 * de entrenar aquí no sale hasta F1-FICHA-CONTEXTO.
 * @author Frontend Team
 * @since 2026-12-03
 */

import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
    AUTH_CONFIG,
    baseApi,
    selectActiveOrgId,
    storage,
    useCreateBusinessOrganizationMutation,
    useGetMyOrganizationsQuery,
    useSwitchOrganizationMutation,
    type OrganizationWithRoleOut,
} from "@nexia/shared";
import type { RootState } from "@nexia/shared/store";
import {
    contextEntryPath,
    showsContextSelector,
} from "@/components/organization/orgPortalAccess";
import {
    ORG_CONTEXT_CREATE_FAILED,
    ORG_CONTEXT_LIST_FAILED,
    ORG_CONTEXT_SWITCH_FAILED,
} from "@/components/organization/organizationPortalPresentation";
import { requestLeaveAppointmentForm } from "@/lib/appointmentLeaveGuard";

function readApiDetail(error: unknown, fallback: string): string {
    if (typeof error === "object" && error !== null && "data" in error) {
        const data = (error as { data?: unknown }).data;
        if (typeof data === "string" && data.length > 0) return data;
        if (typeof data === "object" && data !== null && "detail" in data) {
            const detail = (data as { detail?: unknown }).detail;
            if (typeof detail === "string" && detail.length > 0) return detail;
        }
    }
    return fallback;
}

async function readRefreshToken(): Promise<string | undefined> {
    try {
        const value = await storage.getItem(AUTH_CONFIG.REFRESH_KEY);
        return value != null && value.length > 0 ? value : undefined;
    } catch {
        return undefined;
    }
}

export function useOrgContextSwitch() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector((state: RootState) => state.auth.user);
    const activeOrgId = useSelector(selectActiveOrgId);
    const enabled = showsContextSelector(user?.role);
    const query = useGetMyOrganizationsQuery(undefined, { skip: !enabled });
    const [switchOrg] = useSwitchOrganizationMutation();
    const [createOrg] = useCreateBusinessOrganizationMutation();
    const [switching, setSwitching] = useState(false);
    const [creating, setCreating] = useState(false);
    const [switchError, setSwitchError] = useState<string | null>(null);
    const [createError, setCreateError] = useState<string | null>(null);

    const enter = async (
        org: OrganizationWithRoleOut,
        returnPath?: string,
    ): Promise<boolean> => {
        if (org.id === activeOrgId) return true;
        if (!(await requestLeaveAppointmentForm())) return false;
        setSwitchError(null);
        setSwitching(true);
        try {
            dispatch(baseApi.util.resetApiState());
            const refresh = await readRefreshToken();
            await switchOrg({ orgId: org.id, refresh_token: refresh }).unwrap();
            dispatch(baseApi.util.resetApiState());
            navigate(returnPath ?? contextEntryPath(org), { replace: true });
            return true;
        } catch (error) {
            setSwitchError(readApiDetail(error, ORG_CONTEXT_SWITCH_FAILED));
            void query.refetch();
            return false;
        } finally {
            setSwitching(false);
        }
    };

    const create = async (name: string): Promise<boolean> => {
        setCreateError(null);
        setCreating(true);
        try {
            const created = await createOrg({ name }).unwrap();
            dispatch(baseApi.util.resetApiState());
            const refresh = await readRefreshToken();
            await switchOrg({ orgId: created.id, refresh_token: refresh }).unwrap();
            dispatch(baseApi.util.resetApiState());
            navigate(created.is_personal ? "/dashboard" : "/dashboard/org", { replace: true });
            return true;
        } catch (error) {
            setCreateError(readApiDetail(error, ORG_CONTEXT_CREATE_FAILED));
            void query.refetch();
            return false;
        } finally {
            setCreating(false);
        }
    };

    return {
        enabled,
        organizations: query.data ?? [],
        activeOrgId,
        switching,
        creating,
        switchError,
        createError,
        listError: query.isError ? readApiDetail(query.error, ORG_CONTEXT_LIST_FAILED) : null,
        clearCreateError: () => setCreateError(null),
        enter,
        create,
    };
}
