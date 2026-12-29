/**
 * PlatformPremiumAccountPage.tsx — Mi cuenta premium de entrenador y admin.
 * Contexto: /dashboard/account. Tokens DESIGN_PREMIUM, filas V13 y NexiaPremiumModal.
 * Notas de mantenimiento: edición y contraseña viven en modal; la página solo lee el perfil.
 * @author Frontend Team
 * @since 2026-12-29
 */

import React from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, LogOut, ScrollText, UserRound } from "lucide-react";
import { CREDITS_COPY, CREDITS_PATH } from "@/pages/creditsPresentation";
import { AthleteProfileEditForm } from "@/components/athlete/account/AthleteProfileEditForm";
import { AthleteSettingsRow } from "@/components/athlete/account/AthleteSettingsRow";
import { AthleteSettingsSection } from "@/components/athlete/account/AthleteSettingsSection";
import { AthleteChangePasswordSheetForm } from "@/components/athlete/account/AthleteChangePasswordSheetForm";
import { DeleteAccountModal } from "@/components/account/modals/DeleteAccountModal";
import {
    NexiaPremiumModal,
    NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS,
    NEXIA_PREMIUM_MODAL_PRIMARY_CTA_CLASS,
} from "@/components/ui/modals";
import { LogoutConfirmationModal } from "@/components/auth/modals/LogoutConfirmationModal";
import { Button } from "@/components/ui/buttons";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    NexiaSkeletonCard,
    NexiaSkeletonLine,
} from "@/components/ui/skeleton";
import { usePlatformPremiumAccount } from "@/hooks/account/usePlatformPremiumAccount";
import { useChangePasswordForm } from "@/hooks/account/useChangePasswordForm";
import { cn } from "@/lib/utils";
import {
    PLATFORM_ACCOUNT_AVATAR,
    PLATFORM_ACCOUNT_AVATAR_TEXT,
    PLATFORM_ACCOUNT_COLUMN,
    PLATFORM_ACCOUNT_COPY,
    PLATFORM_ACCOUNT_DELETE_LINK,
    PLATFORM_ACCOUNT_DELETE_WRAP,
    PLATFORM_ACCOUNT_EMAIL,
    PLATFORM_ACCOUNT_EYEBROW,
    PLATFORM_ACCOUNT_FIELD_LABEL,
    PLATFORM_ACCOUNT_FIELD_SPAN,
    PLATFORM_ACCOUNT_FIELD_VALUE,
    PLATFORM_ACCOUNT_FIELDS,
    PLATFORM_ACCOUNT_GLOW,
    PLATFORM_ACCOUNT_GRID,
    PLATFORM_ACCOUNT_HEADING,
    PLATFORM_ACCOUNT_HERO,
    PLATFORM_ACCOUNT_HERO_BODY,
    PLATFORM_ACCOUNT_HERO_ROW,
    PLATFORM_ACCOUNT_LOADING,
    PLATFORM_ACCOUNT_LOADING_STATUS,
    PLATFORM_ACCOUNT_META,
    PLATFORM_ACCOUNT_NAME,
    PLATFORM_ACCOUNT_PAGE,
    PLATFORM_ACCOUNT_SKELETON_HERO,
    PLATFORM_ACCOUNT_SKELETON_SECTION,
    PLATFORM_ACCOUNT_SKELETON_SUBTITLE,
    PLATFORM_ACCOUNT_SKELETON_TITLE,
    PLATFORM_ACCOUNT_STACK,
    PLATFORM_ACCOUNT_SUBTITLE,
    PLATFORM_ACCOUNT_TITLE,
} from "./platformAccountPresentation";

export const PlatformPremiumAccountPage: React.FC = () => {
    const navigate = useNavigate();
    const {
        user,
        email,
        firstName,
        lastName,
        fullName,
        initials,
        metaLine,
        profileForm,
        isLoading,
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
    } = usePlatformPremiumAccount();
    const changePasswordForm = useChangePasswordForm();

    if (isLoading) {
        return (
            <div className={PLATFORM_ACCOUNT_LOADING} aria-busy="true">
                <p className={PLATFORM_ACCOUNT_LOADING_STATUS}>{PLATFORM_ACCOUNT_COPY.loading}</p>
                <NexiaSkeletonLine className={PLATFORM_ACCOUNT_SKELETON_TITLE} />
                <NexiaSkeletonLine className={PLATFORM_ACCOUNT_SKELETON_SUBTITLE} />
                <NexiaSkeletonCard className={PLATFORM_ACCOUNT_SKELETON_HERO} />
                <NexiaSkeletonCard className={PLATFORM_ACCOUNT_SKELETON_SECTION} />
            </div>
        );
    }

    return (
        <>
            <div className={PLATFORM_ACCOUNT_PAGE}>
                <div className={PLATFORM_ACCOUNT_GLOW} aria-hidden />

                <div className={PLATFORM_ACCOUNT_STACK}>
                    <header className={PLATFORM_ACCOUNT_HEADING}>
                        <h1 className={PLATFORM_ACCOUNT_TITLE}>{PLATFORM_ACCOUNT_COPY.title}</h1>
                        <p className={PLATFORM_ACCOUNT_SUBTITLE}>{PLATFORM_ACCOUNT_COPY.subtitle}</p>
                    </header>

                    <div className={PLATFORM_ACCOUNT_GRID}>
                        <div className={PLATFORM_ACCOUNT_COLUMN}>
                            <article className={PLATFORM_ACCOUNT_HERO}>
                                <NexiaGlassAccentRim />
                                <div className={PLATFORM_ACCOUNT_HERO_ROW}>
                                    <div className={PLATFORM_ACCOUNT_AVATAR} aria-hidden>
                                        <span className={PLATFORM_ACCOUNT_AVATAR_TEXT}>{initials}</span>
                                    </div>
                                    <div className={PLATFORM_ACCOUNT_HERO_BODY}>
                                        <p className={PLATFORM_ACCOUNT_EYEBROW}>
                                            {PLATFORM_ACCOUNT_COPY.identityEyebrow}
                                        </p>
                                        <p className={PLATFORM_ACCOUNT_NAME}>{fullName}</p>
                                        <p className={PLATFORM_ACCOUNT_EMAIL}>{email}</p>
                                        {metaLine ? (
                                            <p className={PLATFORM_ACCOUNT_META}>{metaLine}</p>
                                        ) : null}
                                    </div>
                                </div>

                                <dl className={PLATFORM_ACCOUNT_FIELDS}>
                                    <div>
                                        <dt className={PLATFORM_ACCOUNT_FIELD_LABEL}>
                                            {PLATFORM_ACCOUNT_COPY.fieldFirstName}
                                        </dt>
                                        <dd className={PLATFORM_ACCOUNT_FIELD_VALUE}>{firstName}</dd>
                                    </div>
                                    <div>
                                        <dt className={PLATFORM_ACCOUNT_FIELD_LABEL}>
                                            {PLATFORM_ACCOUNT_COPY.fieldLastName}
                                        </dt>
                                        <dd className={PLATFORM_ACCOUNT_FIELD_VALUE}>{lastName}</dd>
                                    </div>
                                    <div className={PLATFORM_ACCOUNT_FIELD_SPAN}>
                                        <dt className={PLATFORM_ACCOUNT_FIELD_LABEL}>
                                            {PLATFORM_ACCOUNT_COPY.fieldEmail}
                                        </dt>
                                        <dd className={PLATFORM_ACCOUNT_FIELD_VALUE}>{email}</dd>
                                    </div>
                                </dl>
                            </article>
                        </div>

                        <div className={PLATFORM_ACCOUNT_COLUMN}>
                            <AthleteSettingsSection title={PLATFORM_ACCOUNT_COPY.settingsSection}>
                                <AthleteSettingsRow
                                    icon={UserRound}
                                    label={PLATFORM_ACCOUNT_COPY.editProfile}
                                    hint={PLATFORM_ACCOUNT_COPY.editProfileHint}
                                    onClick={openEditSheet}
                                />
                                <AthleteSettingsRow
                                    icon={KeyRound}
                                    label={PLATFORM_ACCOUNT_COPY.changePassword}
                                    hint={PLATFORM_ACCOUNT_COPY.changePasswordHint}
                                    onClick={openPasswordSheet}
                                    isLast
                                />
                            </AthleteSettingsSection>

                            <AthleteSettingsSection title={PLATFORM_ACCOUNT_COPY.infoSection}>
                                <AthleteSettingsRow
                                    icon={ScrollText}
                                    label={CREDITS_COPY.settingsLabel}
                                    hint={CREDITS_COPY.settingsHint}
                                    onClick={() => navigate(CREDITS_PATH)}
                                    isLast
                                />
                            </AthleteSettingsSection>

                            <AthleteSettingsSection title={PLATFORM_ACCOUNT_COPY.sessionSection}>
                                <AthleteSettingsRow
                                    icon={LogOut}
                                    label={PLATFORM_ACCOUNT_COPY.logout}
                                    hint={PLATFORM_ACCOUNT_COPY.logoutHint}
                                    onClick={openLogoutConfirm}
                                    showChevron={false}
                                    variant="destructive"
                                    isLast
                                />
                            </AthleteSettingsSection>
                        </div>
                    </div>

                    {user?.role !== "admin" && (
                        <div className={PLATFORM_ACCOUNT_DELETE_WRAP}>
                            <button
                                type="button"
                                onClick={openDeleteModal}
                                className={PLATFORM_ACCOUNT_DELETE_LINK}
                            >
                                {PLATFORM_ACCOUNT_COPY.deleteAccount}
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <NexiaPremiumModal
                isOpen={editSheetOpen}
                onClose={closeEditSheet}
                isLoading={profileForm.isLoading}
                title={PLATFORM_ACCOUNT_COPY.editTitle}
                description={PLATFORM_ACCOUNT_COPY.editDescription}
                maxWidth="md"
                footer={
                    <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                        <Button
                            type="button"
                            variant="ghost-primary"
                            onClick={closeEditSheet}
                            disabled={profileForm.isLoading}
                        >
                            {PLATFORM_ACCOUNT_COPY.cancel}
                        </Button>
                        <Button
                            type="submit"
                            form={PLATFORM_ACCOUNT_COPY.profileFormId}
                            variant="primary"
                            isLoading={profileForm.isLoading}
                            disabled={profileForm.isLoading}
                            className={cn(NEXIA_PREMIUM_MODAL_PRIMARY_CTA_CLASS)}
                        >
                            {profileForm.isLoading
                                ? PLATFORM_ACCOUNT_COPY.savingProfile
                                : PLATFORM_ACCOUNT_COPY.saveProfile}
                        </Button>
                    </div>
                }
            >
                <AthleteProfileEditForm
                    profile={profileForm}
                    formId={PLATFORM_ACCOUNT_COPY.profileFormId}
                />
            </NexiaPremiumModal>

            <NexiaPremiumModal
                isOpen={passwordSheetOpen}
                onClose={closePasswordSheet}
                isLoading={changePasswordForm.isLoading}
                title={PLATFORM_ACCOUNT_COPY.passwordTitle}
                description={PLATFORM_ACCOUNT_COPY.passwordDescription}
                maxWidth="md"
                footer={
                    <div className={NEXIA_PREMIUM_MODAL_FORM_FOOTER_ACTIONS_CLASS}>
                        <Button
                            type="button"
                            variant="ghost-primary"
                            onClick={closePasswordSheet}
                            disabled={changePasswordForm.isLoading}
                        >
                            {PLATFORM_ACCOUNT_COPY.cancel}
                        </Button>
                        <Button
                            type="submit"
                            form={PLATFORM_ACCOUNT_COPY.passwordFormId}
                            variant="primary"
                            isLoading={changePasswordForm.isLoading}
                            disabled={changePasswordForm.isLoading}
                            className={cn(NEXIA_PREMIUM_MODAL_PRIMARY_CTA_CLASS)}
                        >
                            {changePasswordForm.isLoading
                                ? PLATFORM_ACCOUNT_COPY.savingPassword
                                : PLATFORM_ACCOUNT_COPY.savePassword}
                        </Button>
                    </div>
                }
            >
                <AthleteChangePasswordSheetForm
                    form={changePasswordForm}
                    formId={PLATFORM_ACCOUNT_COPY.passwordFormId}
                />
            </NexiaPremiumModal>

            <DeleteAccountModal
                isOpen={deleteOpen}
                onClose={closeDeleteModal}
                onDeleteSuccess={handleDeleteSuccess}
                userName={fullName}
                userEmail={email}
            />

            <LogoutConfirmationModal
                isOpen={logoutConfirmOpen}
                onConfirm={() => void handleLogout()}
                onCancel={closeLogoutConfirm}
                isLoading={isLoggingOut}
                userName={fullName}
            />

            {isLoggingOut && (
                <span className="sr-only" aria-live="polite">
                    {PLATFORM_ACCOUNT_COPY.loggingOut}
                </span>
            )}
        </>
    );
};

export default PlatformPremiumAccountPage;
