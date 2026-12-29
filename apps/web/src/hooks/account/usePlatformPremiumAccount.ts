/**
 * usePlatformPremiumAccount.ts — Orquestación Mi cuenta premium (admin / trainer).
 * Contexto: PlatformPremiumAccountPage. Sin contexto de cliente.
 * Notas de mantenimiento: nombre y apellidos salen del usuario autenticado, sin recorte de saludo. Abrir o cerrar perfil y contraseña descarta el borrador.
 * @author Frontend Team
 * @since 2026-12-29
 */

import { useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { logout, selectUser, useLogout } from "@nexia/shared";
import type { AppDispatch } from "@nexia/shared/store";
import { USER_ROLES } from "@nexia/shared/utils/roles";
import { getAthleteProfileInitials } from "@nexia/shared/utils/athlete/athleteProfileDisplay";
import { useAccountProfileUpdate } from "@/hooks/account/useAccountProfileUpdate";
import { useChangePasswordForm } from "@/hooks/account/useChangePasswordForm";
import { PLATFORM_ACCOUNT_COPY } from "@/pages/account/platformAccountPresentation";

const ROLE_META: Record<string, string> = {
    [USER_ROLES.ADMIN]: PLATFORM_ACCOUNT_COPY.roleAdmin,
    [USER_ROLES.TRAINER]: PLATFORM_ACCOUNT_COPY.roleTrainer,
};

export function usePlatformPremiumAccount() {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const user = useSelector(selectUser);
    const profileForm = useAccountProfileUpdate();
    const changePasswordForm = useChangePasswordForm();

    const [editSheetOpen, setEditSheetOpen] = useState(false);
    const [passwordSheetOpen, setPasswordSheetOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

    const { logout: handleLogout, isLoading: isLoggingOut } = useLogout({
        onNavigate: (path) => navigate(path, { replace: true }),
    });

    const firstName = user?.nombre ?? "";
    const lastName = user?.apellidos ?? "";

    const fullName = useMemo(
        () => `${firstName} ${lastName}`.trim(),
        [firstName, lastName]
    );

    const initials = useMemo(
        () => getAthleteProfileInitials(firstName, lastName),
        [firstName, lastName]
    );

    const metaLine = useMemo(() => {
        const role = user?.role ?? "";
        return ROLE_META[role] ?? null;
    }, [user?.role]);

    const discardProfileDraft = profileForm.discardDraft;
    const discardPasswordDraft = changePasswordForm.discardDraft;

    const openEditSheet = useCallback(() => {
        discardProfileDraft();
        setEditSheetOpen(true);
    }, [discardProfileDraft]);
    const closeEditSheet = useCallback(() => {
        discardProfileDraft();
        setEditSheetOpen(false);
    }, [discardProfileDraft]);
    const openPasswordSheet = useCallback(() => {
        discardPasswordDraft();
        setPasswordSheetOpen(true);
    }, [discardPasswordDraft]);
    const closePasswordSheet = useCallback(() => {
        discardPasswordDraft();
        setPasswordSheetOpen(false);
    }, [discardPasswordDraft]);
    const openDeleteModal = useCallback(() => setDeleteOpen(true), []);
    const closeDeleteModal = useCallback(() => setDeleteOpen(false), []);
    const openLogoutConfirm = useCallback(() => setLogoutConfirmOpen(true), []);
    const closeLogoutConfirm = useCallback(() => setLogoutConfirmOpen(false), []);

    const handleDeleteSuccess = useCallback(async () => {
        await dispatch(logout());
        navigate("/auth/login", { replace: true });
    }, [dispatch, navigate]);

    return {
        user,
        email: user?.email ?? "",
        firstName,
        lastName,
        fullName,
        initials,
        metaLine,
        profileForm,
        changePasswordForm,
        isLoading: !user,
        editSheetOpen,
        passwordSheetOpen,
        deleteOpen,
        logoutConfirmOpen,
        isLoggingOut,
        openEditSheet,
        closeEditSheet,
        openPasswordSheet,
        closePasswordSheet,
        openDeleteModal,
        closeDeleteModal,
        openLogoutConfirm,
        closeLogoutConfirm,
        handleLogout,
        handleDeleteSuccess,
    };
}
