/**
 * Redux slice para el estado de autenticación.
 * Gestiona usuario, token, org activa, loading y errores de login.
 * La org sale del access token (P1b) y del switch-org. El id del aparato
 * solo orienta un login nuevo y se borra en el logout.
 *
 * @author Frontend
 * @since v1.0.0
 */

import { createSlice, PayloadAction, Slice, createAsyncThunk } from "@reduxjs/toolkit";
import { AuthState, User } from "@nexia/shared/types/auth";
import type { OrgRole } from "@nexia/shared/types/organization";
import { AUTH_CONFIG } from "@nexia/shared/config/constants";
import { storage } from '@nexia/shared/storage/IStorage';
import { authApi } from '@nexia/shared/api/authApi';
import { clearAthleteLoggerDraftsForUser } from "../offline/athleteSessionDb";
import {
    readAccessTokenOrgClaims,
    SESSION_ORG_SYNCED,
    type SessionOrgSyncedPayload,
} from "../auth/orgSession";

/**
 * Carga estado inicial desde storage de forma async.
 * NOTA: Como esto se ejecuta síncronamente al importar el módulo,
 * usamos valores por defecto y luego hidratamos via middleware.
 */
const initialState: AuthState = {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true, // True hasta que hidratación complete
    error: null,
    activeOrgId: null,
    orgRole: null,
};

function assignOrgFromToken(state: AuthState, token: string | null): void {
    const claims = readAccessTokenOrgClaims(token);
    state.activeOrgId = claims.activeOrgId;
    state.orgRole = claims.orgRole;
}

function applySession(
    state: AuthState,
    payload: { user: User; token: string; refreshToken?: string }
): void {
    state.user = payload.user;
    state.token = payload.token;
    state.isAuthenticated = true;
    state.isLoading = false;
    state.error = null;
    assignOrgFromToken(state, payload.token);

    storage.setItem(AUTH_CONFIG.TOKEN_KEY, payload.token);
    storage.setItem(AUTH_CONFIG.USER_KEY, JSON.stringify(payload.user));
    if (payload.refreshToken) {
        storage.setItem(AUTH_CONFIG.REFRESH_KEY, payload.refreshToken);
    }
}

function clearOrg(state: AuthState): void {
    state.activeOrgId = null;
    state.orgRole = null;
}

/**
 * Async thunk para hidratar estado desde storage al iniciar app.
 */
export const hydrateAuth = createAsyncThunk(
    'auth/hydrate',
    async (_, { rejectWithValue }) => {
        try {
            const token = await storage.getItem(AUTH_CONFIG.TOKEN_KEY);
            const userStr = await storage.getItem(AUTH_CONFIG.USER_KEY);
            
            
            let user: User | null = null;
            if (userStr) {
                try {
                    user = JSON.parse(userStr);
                } catch (parseError) {
                    if (process.env.NODE_ENV !== 'production') {
                        console.error("❌ [hydrateAuth] Parse error:", parseError);
                    }
                    await storage.removeItem(AUTH_CONFIG.USER_KEY);
                }
            }
            
            
            return { user, token };
        } catch (error) {
            if (process.env.NODE_ENV !== 'production') {
                console.error("❌ [hydrateAuth] Hydration failed:", error);
            }
            return rejectWithValue('Hydration failed');
        }
    }
);

// Async thunk para logout profesional
export const logout = createAsyncThunk(
    'auth/logout',
    async (_, { dispatch, rejectWithValue }) => {
        // Intentar obtener refresh_token del storage
        let refreshToken: string | null = null;
        try {
            refreshToken = await storage.getItem(AUTH_CONFIG.REFRESH_KEY);
        } catch (storageError) {
            // Si falla obtener del storage, continuar con limpieza local
            if (process.env.NODE_ENV !== 'production') {
                console.warn('[logout] Failed to read refresh_token from storage:', storageError);
            }
        }
        
        // ✅ NOTA: resetApiState() ya se ejecutó en useLogout ANTES de disparar este thunk
        // No es necesario ejecutarlo aquí de nuevo
        
        // Si hay refresh_token, intentar llamar al backend para revocarlo
        // El backend requiere refresh_token obligatorio según schema RefreshRequest
        if (refreshToken && typeof refreshToken === 'string' && refreshToken.trim() !== '') {
            try {
                // RTK Query initiate devuelve una promesa directamente
                await dispatch(authApi.endpoints.logout.initiate({ refresh_token: refreshToken }));
            } catch (apiError) {
                // Si falla el logout del backend, continuar con limpieza local por seguridad
                // Esto puede pasar si el token ya está revocado o es inválido
                // No es un error crítico, continuamos con limpieza local
                if (process.env.NODE_ENV !== 'production') {
                    console.warn('[logout] Backend logout failed, proceeding with local cleanup:', apiError);
                }
            }
        }
        
        // Logout a propósito: el borrador de este usuario no debe quedar para otra persona.
        // La sesión caducada (sessionExpired) no pasa por aquí y conserva el borrador.
        try {
            const userRaw = await storage.getItem(AUTH_CONFIG.USER_KEY);
            if (userRaw) {
                const parsed = JSON.parse(userRaw) as { id?: unknown };
                if (typeof parsed.id === "number") {
                    await clearAthleteLoggerDraftsForUser(parsed.id);
                }
            }
        } catch {
            // El logout sigue: el borrador queda ligado al usuario y otro login no lo ve.
        }

        // Limpieza async de storage (siempre ejecutar, incluso si falla el backend)
        // Esto es lo más importante - garantizar que las credenciales se eliminen localmente
        try {
            await storage.removeItem(AUTH_CONFIG.TOKEN_KEY);
            await storage.removeItem(AUTH_CONFIG.REFRESH_KEY);
            await storage.removeItem(AUTH_CONFIG.USER_KEY);
            await storage.removeItem(AUTH_CONFIG.LAST_ORG_KEY);
        } catch (cleanupError) {
            // Si falla la limpieza, esto SÍ es un error crítico
            if (process.env.NODE_ENV !== 'production') {
                console.error('[logout] Critical: Failed to clean storage:', cleanupError);
            }
            return rejectWithValue('Error during storage cleanup');
        }
        
        // Logout exitoso (limpieza local completada)
        return null;
    }
);

// Slice de Redux tipado correctamente
export const authSlice: Slice<AuthState> = createSlice({
    name: "auth",
    initialState,
    reducers: {
        // Acción cuando login es exitoso
        loginSuccess: (
            state: AuthState,
            action: PayloadAction<{ user: User; token: string; refreshToken?: string }>
        ) => {
            applySession(state, action.payload);
        },

        // Acción cuando registro es exitoso (autologin)
        registerSuccess: (
            state: AuthState,
            action: PayloadAction<{ user: User; token: string; refreshToken?: string }>
        ) => {
            applySession(state, action.payload);
        },

        /**
         * Sustituye access y refresh al cambiar de org.
         * El id queda en el aparato para un login posterior. El logout lo borra.
         */
        orgSwitched: (
            state: AuthState,
            action: PayloadAction<{
                accessToken: string;
                refreshToken?: string;
                activeOrgId: number;
                orgRole: OrgRole | null;
            }>
        ) => {
            state.token = action.payload.accessToken;
            state.activeOrgId = action.payload.activeOrgId;
            state.orgRole = action.payload.orgRole;
            state.isAuthenticated = true;
            state.isLoading = false;
            state.error = null;

            storage.setItem(AUTH_CONFIG.TOKEN_KEY, action.payload.accessToken);
            if (action.payload.refreshToken) {
                storage.setItem(AUTH_CONFIG.REFRESH_KEY, action.payload.refreshToken);
            }
            storage.setItem(AUTH_CONFIG.LAST_ORG_KEY, String(action.payload.activeOrgId));
        },

        // Acción cuando login falla
        loginFailure: (state: AuthState, action: PayloadAction<string>) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.isLoading = false;
            state.error = action.payload;
            clearOrg(state);

            storage.removeItem(AUTH_CONFIG.TOKEN_KEY);
            storage.removeItem(AUTH_CONFIG.USER_KEY);
            storage.removeItem(AUTH_CONFIG.REFRESH_KEY);
        },

        // Acción para limpiar errores
        clearError: (state: AuthState) => {
            state.error = null;
        },

        // Acción para indicar loading
        setLoading: (state: AuthState, action: PayloadAction<boolean>) => {
            state.isLoading = action.payload;
        },

        // Acción para establecer usuario actual (perfil guardado o hidratación).
        // Persiste USER_KEY: si no, un reload recupera el nombre anterior.
        setCurrentUser: (state: AuthState, action: PayloadAction<User>) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.isLoading = false;
            state.error = null;
            storage.setItem(AUTH_CONFIG.USER_KEY, JSON.stringify(action.payload));
        },

        /** Access/refresh inválidos tras fallo de POST /auth/refresh — limpia sesión local. */
        sessionExpired: (state: AuthState) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.isLoading = false;
            state.error = null;
            clearOrg(state);
            storage.removeItem(AUTH_CONFIG.TOKEN_KEY);
            storage.removeItem(AUTH_CONFIG.REFRESH_KEY);
            storage.removeItem(AUTH_CONFIG.USER_KEY);
        },
    },
    extraReducers: (builder) => {
        builder
            // Hydration handlers
                .addCase(hydrateAuth.pending, (state) => {
                    state.isLoading = true;
                })
            .addCase(hydrateAuth.fulfilled, (state, action) => {
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = !!(action.payload.token && action.payload.user);
                state.isLoading = false;
                assignOrgFromToken(state, action.payload.token);
            })
            .addCase(hydrateAuth.rejected, (state, action) => {
                if (process.env.NODE_ENV !== 'production') {
                    console.error("❌ [hydrateAuth.rejected] Hydration rejected:", action.payload);
                }
                state.isLoading = false;
                state.error = 'Failed to restore session';
            })
            // Logout async thunk handlers
            .addCase(logout.pending, (state) => {
                // Actualizar estado de inmediato para que los hooks vean isAuthenticated = false.
                // Así no salen queries durante el logout.
                state.user = null;
                state.token = null;
                state.isAuthenticated = false;
                state.isLoading = true;
                state.error = null;
                clearOrg(state);
            })
            .addCase(logout.fulfilled, (state) => {
                // Estado ya está limpio en pending, solo actualizar loading
                state.isLoading = false;
                state.error = null;
            })
            .addCase(logout.rejected, (state, action) => {
                state.isLoading = false;
                state.error = action.payload as string || 'Logout failed';
                // Aún así, limpiar las credenciales por seguridad
                state.user = null;
                state.token = null;
                state.isAuthenticated = false;
                clearOrg(state);
            })
            .addMatcher(
                (action): action is PayloadAction<SessionOrgSyncedPayload> =>
                    action.type === SESSION_ORG_SYNCED,
                (state, action) => {
                    state.activeOrgId = action.payload.activeOrgId;
                    state.orgRole = action.payload.orgRole;
                    if (action.payload.token) {
                        state.token = action.payload.token;
                    }
                }
            );
    },
});

// Exportar acciones sincrónicas del slice
export const {
    loginSuccess,
    registerSuccess,
    orgSwitched,
    loginFailure,
    clearError,
    setLoading,
    setCurrentUser,
    sessionExpired,
} = authSlice.actions;

// Selectores tipados
export const selectAuth = (state: { auth: AuthState }) => state.auth;
export const selectUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) =>
    state.auth.isAuthenticated;
export const selectActiveOrgId = (state: { auth: AuthState }) => state.auth.activeOrgId;
export const selectOrgRole = (state: { auth: AuthState }) => state.auth.orgRole;

// Exportar reducer
export default authSlice.reducer;