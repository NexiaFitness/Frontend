/**
 * applyRememberedOrganization.ts — Atajo de org para un login nuevo.
 * Contexto: si este aparato guardó una org y la membresía sigue activa,
 * llama a switch-org. Si ya no está, se queda la org del servidor y no
 * hay error. Una sola org no cambia la sesión.
 * Notas de mantenimiento: no rechaza el thunk. El login no debe mostrar
 * un fallo por este atajo. El logout borra el id en authSlice.
 * @author Frontend
 * @since v6.3.0
 */

import { createAsyncThunk } from "@reduxjs/toolkit";
import { AUTH_CONFIG } from "@nexia/shared/config/constants";
import { storage } from "@nexia/shared/storage/IStorage";
import type { AuthState } from "@nexia/shared/types/auth";
import { organizationsApi } from "../api/organizationsApi";
import { decideDeviceOrgSwitch, parseRememberedOrgId } from "../auth/orgSession";

function isForbidden(error: unknown): boolean {
    return (
        typeof error === "object" &&
        error !== null &&
        "status" in error &&
        (error as { status: unknown }).status === 403
    );
}

export const applyRememberedOrganization = createAsyncThunk(
    "auth/applyRememberedOrganization",
    async (_, { dispatch, getState }) => {
        let raw: string | null = null;
        try {
            raw = await storage.getItem(AUTH_CONFIG.LAST_ORG_KEY);
        } catch {
            return { outcome: "skip" as const };
        }
        const rememberedOrgId = parseRememberedOrgId(raw);
        if (rememberedOrgId == null) return { outcome: "skip" as const };

        const request = dispatch(
            organizationsApi.endpoints.getMyOrganizations.initiate(undefined, {
                forceRefetch: true,
            })
        );
        let membershipIds: number[];
        try {
            const memberships = await request.unwrap();
            membershipIds = memberships.map((membership) => membership.id);
        } catch {
            return { outcome: "stay" as const };
        } finally {
            request.unsubscribe();
        }

        const sessionOrgId = (getState() as { auth: AuthState }).auth.activeOrgId;
        const decision = decideDeviceOrgSwitch({
            rememberedOrgId,
            membershipOrgIds: membershipIds,
            sessionOrgId,
        });

        if (decision === "drop") {
            try {
                await storage.removeItem(AUTH_CONFIG.LAST_ORG_KEY);
            } catch {
                // La sesión del servidor sigue valiendo.
            }
            return { outcome: "stay" as const };
        }
        if (decision !== "switch") return { outcome: "stay" as const };

        let refresh: string | null = null;
        try {
            refresh = await storage.getItem(AUTH_CONFIG.REFRESH_KEY);
        } catch {
            refresh = null;
        }

        try {
            await dispatch(
                organizationsApi.endpoints.switchOrganization.initiate({
                    orgId: rememberedOrgId,
                    refresh_token: refresh ?? undefined,
                })
            ).unwrap();
            return { outcome: "switched" as const };
        } catch (error) {
            if (isForbidden(error)) {
                try {
                    await storage.removeItem(AUTH_CONFIG.LAST_ORG_KEY);
                } catch {
                    // Sin aviso: el login entra en la org que mandó el servidor.
                }
            }
            return { outcome: "stay" as const };
        }
    }
);
