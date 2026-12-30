/**
 * AthleteOnboardingPage — wizard 4 pasos post-invitación.
 * Contexto: `/onboarding/athlete`. Carga, error de ficha y wizard.
 * Contratos: DESIGN_PREMIUM.md §5.2 (si el aviso es todo el contenido, ScreenStateCard),
 * DESIGN_MOBILE_FIRST_ATLETA.md, agent.md §7 y §11.
 *
 * @author Frontend Team
 * @since v10.4.1
 * @updated v10.4.2 - Card del wizard con PLATFORM_FORM_SHELL y rim premium
 */

import React from "react";
import { useNavigate } from "react-router-dom";
import { RotateCcw } from "lucide-react";
import { useAthleteOnboarding } from "@nexia/shared";
import { ATHLETE_ONBOARDING_STEP_LABELS } from "@nexia/shared/types/athleteOnboarding";
import { Button } from "@/components/ui/buttons";
import { LogoutButton } from "@/components/ui/buttons/LogoutButton";
import { Alert } from "@/components/ui/feedback";
import { ScreenStateCard } from "@/components/ui/feedback/ScreenStateCard";
import { SCREEN_STATE_PAGE_CLASS } from "@/components/ui/feedback/screenStatePresentation";
import { ALERT_ACTION_ICON_CLASS } from "@/components/ui/feedback/alertPresentation";
import {
    extractHttpStatus,
    resolveResourceQueryKind,
} from "@/components/ui/feedback/resourceQueryStateContract";
import { ATHLETE_PRIMARY_CTA } from "@/components/athlete/account/athleteSettingsPresentation";
import { AthletePageLoading } from "@/components/athlete/AthletePageLoading";
import { TrainingGoals } from "@/components/clients/shared/TrainingGoals";
import { Experience } from "@/components/clients/shared/Experience";
import { AthleteOnboardingIdentityStep } from "@/components/athlete/onboarding/AthleteOnboardingIdentityStep";
import { AthleteOnboardingHealthStep } from "@/components/athlete/onboarding/AthleteOnboardingHealthStep";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    ATHLETE_ONBOARDING_EXIT_BUTTON,
    ATHLETE_ONBOARDING_EXIT_LABEL,
    ATHLETE_ONBOARDING_FOOTER,
    ATHLETE_ONBOARDING_FORM_BODY,
    ATHLETE_ONBOARDING_FORM_CARD,
    ATHLETE_ONBOARDING_FORM_DIVIDER,
    ATHLETE_ONBOARDING_PAGE,
    ATHLETE_ONBOARDING_PAGE_SUBTITLE_CLASS,
    ATHLETE_ONBOARDING_PAGE_TITLE_CLASS,
    ATHLETE_ONBOARDING_PROFILE_ERROR,
    ATHLETE_ONBOARDING_PROGRESS_TRACK,
    ATHLETE_ONBOARDING_RETRY_LABEL,
    ATHLETE_ONBOARDING_SHELL,
    ATHLETE_ONBOARDING_STEP_LABEL,
    ATHLETE_ONBOARDING_STEP_ROW,
    athleteOnboardingProgressWidth,
} from "@/components/athlete/onboarding/athleteOnboardingPresentation";

function AthleteOnboardingExitControl() {
    return (
        <LogoutButton
            variant="ghost-primary"
            size="sm"
            showUserName={false}
            className={ATHLETE_ONBOARDING_EXIT_BUTTON}
        >
            {ATHLETE_ONBOARDING_EXIT_LABEL}
        </LogoutButton>
    );
}

function AthleteOnboardingProfileError({
    error,
    onRetry,
}: {
    error: unknown;
    onRetry: () => void;
}) {
    const kind = resolveResourceQueryKind(extractHttpStatus(error));
    const copy =
        kind === "not_found"
            ? ATHLETE_ONBOARDING_PROFILE_ERROR.notFound
            : ATHLETE_ONBOARDING_PROFILE_ERROR.loadFailed;

    return (
        <div className={SCREEN_STATE_PAGE_CLASS}>
            <ScreenStateCard
                title={copy.title}
                body={copy.body}
                role="alert"
                aria-live="assertive"
                actions={
                    <>
                        <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            className={ATHLETE_PRIMARY_CTA}
                            onClick={onRetry}
                        >
                            <RotateCcw className={ALERT_ACTION_ICON_CLASS} aria-hidden />
                            {ATHLETE_ONBOARDING_RETRY_LABEL}
                        </Button>
                        <LogoutButton
                            variant="ghost-primary"
                            size="sm"
                            showUserName={false}
                            className="min-h-touch-athlete w-full"
                        >
                            {ATHLETE_ONBOARDING_EXIT_LABEL}
                        </LogoutButton>
                    </>
                }
            />
        </div>
    );
}

export const AthleteOnboardingPage: React.FC = () => {
    const navigate = useNavigate();
    const {
        isProfileLoading,
        isProfileFetching,
        isProfileError,
        profileError,
        refetchProfile,
        formData,
        errors,
        serverError,
        currentStep,
        totalSteps,
        updateField,
        goNext,
        goBack,
        submitOnboarding,
        isSubmitting,
        isLastStep,
    } = useAthleteOnboarding();

    const stepProps = { formData, errors, updateField };

    const handlePrimary = async () => {
        if (isLastStep) {
            const ok = await submitOnboarding();
            if (ok) navigate("/dashboard", { replace: true });
            return;
        }
        goNext();
    };

    if (isProfileLoading || (isProfileFetching && isProfileError)) {
        return (
            <div className={ATHLETE_ONBOARDING_SHELL}>
                <AthletePageLoading variant="default" />
            </div>
        );
    }

    if (isProfileError) {
        return (
            <AthleteOnboardingProfileError
                error={profileError}
                onRetry={() => {
                    void refetchProfile();
                }}
            />
        );
    }

    const renderStep = () => {
        switch (currentStep) {
            case 0:
                return <AthleteOnboardingIdentityStep {...stepProps} />;
            case 1:
                return <TrainingGoals {...stepProps} hideHeading />;
            case 2:
                return <Experience {...stepProps} />;
            case 3:
                return <AthleteOnboardingHealthStep {...stepProps} />;
            default:
                return null;
        }
    };

    return (
        <div className={ATHLETE_ONBOARDING_SHELL}>
            <div className={ATHLETE_ONBOARDING_PAGE}>
                <header className="mb-6 space-y-3">
                    <div className={ATHLETE_ONBOARDING_STEP_ROW}>
                        <p className={ATHLETE_ONBOARDING_STEP_LABEL}>
                            Paso {currentStep + 1} de {totalSteps}
                        </p>
                        <AthleteOnboardingExitControl />
                    </div>
                    <h1 className={ATHLETE_ONBOARDING_PAGE_TITLE_CLASS}>
                        Completa tu perfil
                    </h1>
                    <p className={ATHLETE_ONBOARDING_PAGE_SUBTITLE_CLASS}>
                        {ATHLETE_ONBOARDING_STEP_LABELS[currentStep]}
                    </p>
                    <div className={ATHLETE_ONBOARDING_PROGRESS_TRACK} aria-hidden>
                        <div
                            className="h-full rounded-full bg-primary transition-[width] duration-300"
                            style={{ width: athleteOnboardingProgressWidth(currentStep, totalSteps) }}
                        />
                    </div>
                </header>

                {serverError ? (
                    <div className="mb-4">
                        <Alert variant="error">{serverError}</Alert>
                    </div>
                ) : null}

                <div className={ATHLETE_ONBOARDING_FORM_CARD}>
                    <NexiaGlassAccentRim />
                    <div className={ATHLETE_ONBOARDING_FORM_DIVIDER} aria-hidden />
                    <div className={ATHLETE_ONBOARDING_FORM_BODY}>{renderStep()}</div>
                </div>
            </div>

            <div className={ATHLETE_ONBOARDING_FOOTER}>
                <div className="mx-auto flex w-full max-w-lg gap-3 lg:max-w-2xl">
                    {currentStep > 0 ? (
                        <Button
                            type="button"
                            variant="ghost-primary"
                            onClick={goBack}
                            disabled={isSubmitting}
                            className="min-h-touch flex-1 lg:min-h-0"
                        >
                            Anterior
                        </Button>
                    ) : null}
                    <Button
                        type="button"
                        variant="primary"
                        onClick={handlePrimary}
                        disabled={isSubmitting}
                        className="min-h-touch flex-1 lg:min-h-0"
                    >
                        {isSubmitting
                            ? "Guardando…"
                            : isLastStep
                              ? "Confirmar y empezar"
                              : "Siguiente"}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default AthleteOnboardingPage;
