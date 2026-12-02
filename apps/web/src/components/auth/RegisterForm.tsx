/**
 * RegisterForm.tsx — Formulario de registro con autologin automático.
 *
 * Contexto:
 * - Usa RTK Query (authApi) para registro con autologin.
 * - Registro público solo para entrenadores (Q2: atletas vía invitación).
 * - Redirección automática según rol tras registro exitoso.
 * - Compatible con React Web y React Native.
 * - Arquitectura limpia: navegación delegada al componente padre.
 *
 * Flujo:
 * 1. Usuario completa formulario → useRegisterMutation()
 * 2. Backend devuelve tokens → autologin automático
 * 3. Redirección automática según rol (trainer/admin)
 *
 * @since v1.0.0
 * @updated v2.0.0 - Integración con useAuth y autologin
 * @updated v4.4.0 - Migrado a RTK Query (authApi)
 * @updated v6.2.2 - Alta compacta: un selector, sin confirmar contraseña.
 */

import React from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/buttons";
import { Input, NexiaSwitch } from "@/components/ui/forms";
import { ServerErrorBanner } from "@/components/ui/feedback";
import { cn } from "@/lib/utils";
import {
    AUTH_COMPANY_FIELDS,
    AUTH_COMPANY_REVEAL,
    AUTH_COMPANY_REVEAL_INNER,
    AUTH_COMPANY_REVEAL_OPEN,
    AUTH_FIELD_HINT,
    AUTH_FORM_STACK,
    AUTH_INPUT_MOBILE,
    AUTH_LINK,
    AUTH_LINK_MUTED,
    AUTH_REGISTER_COPY,
    AUTH_SUBTITLE,
    AUTH_SUBMIT_MOBILE,
    AUTH_TITLE,
    AUTH_WORK_MODE_INPUT,
    AUTH_WORK_MODE_SHELL,
    AUTH_WORK_MODE_TRACK,
    authWorkModeItemClass,
} from "@/components/auth/authFormPresentation";
import { useRegisterMutation, loginSuccess, loginFailure } from "@nexia/shared";
import { useAuthForm } from "@nexia/shared/hooks/useAuthForm";
import { USER_ROLES } from "@nexia/shared/config/constants";
import { validateRegisterForm, PASSWORD_REQUIREMENTS_HINT } from "@nexia/shared/utils/validations";
import type { AppDispatch } from "@nexia/shared/store";
import type { ProfessionalWorkMode, RegisterCredentials } from "@nexia/shared/types/auth";

interface RegisterFormData {
    email: string;
    password: string;
    nombre: string;
    apellidos: string;
    workMode: ProfessionalWorkMode;
    organizationName: string;
    alsoTrains: boolean;
    [key: string]: unknown;
}

const WORK_MODES: { value: ProfessionalWorkMode; label: string }[] = [
    { value: "independent", label: AUTH_REGISTER_COPY.trainer },
    { value: "center", label: AUTH_REGISTER_COPY.company },
];

const initialFormState: RegisterFormData = {
    email: "",
    password: "",
    nombre: "",
    apellidos: "",
    workMode: "independent",
    organizationName: "",
    alsoTrains: false,
};

const validateTrainerRegisterForm = (formData: RegisterFormData) => {
    const result = validateRegisterForm({
        ...formData,
        role: USER_ROLES.TRAINER,
        work_mode: formData.workMode,
        organization_name: formData.organizationName,
    });
    if (result.errors.organization_name) {
        result.errors.organizationName = result.errors.organization_name;
    }
    return result;
};

export const RegisterForm: React.FC = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const [register, { isLoading }] = useRegisterMutation();

    const {
        formData,
        errors,
        serverError,
        handleInputChange,
        validateForm,
        handleServerError,
        clearErrors,
        setFormData,
    } = useAuthForm({
        initialState: initialFormState,
        validate: validateTrainerRegisterForm,
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;
        clearErrors();

        try {
            const credentials: RegisterCredentials = {
                email: formData.email,
                password: formData.password,
                nombre: formData.nombre,
                apellidos: formData.apellidos,
                role: USER_ROLES.TRAINER,
                work_mode: formData.workMode,
                ...(formData.workMode === "center"
                    ? {
                          organization_name: formData.organizationName.trim(),
                          also_trains: formData.alsoTrains,
                      }
                    : {}),
            };

            const response = await register(credentials).unwrap();

            if (!response?.user || !response?.access_token) {
                console.error("[RegisterForm] Invalid response from server:", response);
                handleServerError({
                    status: 500,
                    data: {
                        detail:
                            "Respuesta inválida del servidor. El usuario puede haberse creado correctamente. Por favor, intenta iniciar sesión.",
                    },
                });
                return;
            }

            dispatch(
                loginSuccess({
                    user: response.user,
                    token: response.access_token,
                    refreshToken: response.refresh_token,
                }),
            );

            navigate("/dashboard", { replace: true });
        } catch (error: unknown) {
            const apiError = error as {
                status?: number;
                data?: { detail?: string };
                message?: string;
            };
            console.error("[RegisterForm] Registration failed:", {
                error,
                status: apiError?.status,
                data: apiError?.data,
                message: apiError?.message,
            });

            if (apiError?.status === 422) {
                const errorDetail = apiError?.data?.detail || "";
                const isDuplicateUser =
                    typeof errorDetail === "string" &&
                    (errorDetail.toLowerCase().includes("already exists") ||
                        errorDetail.toLowerCase().includes("ya existe") ||
                        errorDetail.toLowerCase().includes("duplicate") ||
                        errorDetail.toLowerCase().includes("duplicado"));

                if (isDuplicateUser) {
                    const errorMessage =
                        "Este email ya está registrado. ¿Quieres iniciar sesión?";
                    handleServerError({
                        status: 422,
                        data: { detail: errorMessage },
                    });
                    navigate("/auth/login", {
                        state: { email: formData.email },
                        replace: true,
                    });
                    return;
                }
            }

            const errorMessage =
                apiError?.data?.detail ||
                apiError?.message ||
                "Error al crear la cuenta. Intenta de nuevo.";

            handleServerError({
                status: apiError?.status || 500,
                data: { detail: errorMessage },
            });

            dispatch(loginFailure(errorMessage));
        }
    };

    const handleLogin = () => {
        navigate("/auth/login");
    };

    const isCenter = formData.workMode === "center";

    return (
        <div className={AUTH_FORM_STACK}>
            <div className="text-center">
                <h1 className={AUTH_TITLE}>{AUTH_REGISTER_COPY.title}</h1>
                <p className={AUTH_SUBTITLE}>{AUTH_REGISTER_COPY.subtitle}</p>
            </div>

            <ServerErrorBanner error={serverError} onDismiss={clearErrors} />

            <form onSubmit={handleSubmit} className={AUTH_FORM_STACK} noValidate>
                <div
                    role="radiogroup"
                    aria-label={AUTH_REGISTER_COPY.workMode}
                    className={AUTH_WORK_MODE_SHELL}
                >
                    <div className={AUTH_WORK_MODE_TRACK}>
                        {WORK_MODES.map((mode) => (
                            <label
                                key={mode.value}
                                className={authWorkModeItemClass(formData.workMode === mode.value)}
                            >
                                <input
                                    type="radio"
                                    className={AUTH_WORK_MODE_INPUT}
                                    name="workMode"
                                    value={mode.value}
                                    checked={formData.workMode === mode.value}
                                    onChange={handleInputChange("workMode")}
                                    disabled={isLoading}
                                />
                                {mode.label}
                            </label>
                        ))}
                    </div>
                </div>

                <div
                    className={cn(AUTH_COMPANY_REVEAL, isCenter && AUTH_COMPANY_REVEAL_OPEN)}
                >
                    <div
                        className={AUTH_COMPANY_REVEAL_INNER}
                        aria-hidden={isCenter ? undefined : true}
                        {...(isCenter ? {} : { inert: "" })}
                    >
                        <div className={AUTH_COMPANY_FIELDS}>
                            <Input
                                variant="premium"
                                type="text"
                                name="organization"
                                autoComplete="organization"
                                label={AUTH_REGISTER_COPY.companyName}
                                size="sm"
                                value={formData.organizationName}
                                onChange={handleInputChange("organizationName")}
                                error={isCenter ? errors.organizationName : undefined}
                                placeholder={AUTH_REGISTER_COPY.companyPlaceholder}
                                isRequired
                                disabled={isLoading || !isCenter}
                                className={AUTH_INPUT_MOBILE}
                            />
                            <div>
                                <NexiaSwitch
                                    id="register-also-trains"
                                    label={AUTH_REGISTER_COPY.alsoTrains}
                                    checked={formData.alsoTrains}
                                    describedBy="register-also-trains-hint"
                                    disabled={isLoading || !isCenter}
                                    onChange={(checked) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            alsoTrains: checked,
                                        }))
                                    }
                                />
                                <p id="register-also-trains-hint" className={AUTH_FIELD_HINT}>
                                    {AUTH_REGISTER_COPY.alsoTrainsHint}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <Input
                        variant="premium"
                        type="text"
                        name="given-name"
                        autoComplete="given-name"
                        label="Nombre"
                        size="sm"
                        value={formData.nombre}
                        onChange={handleInputChange("nombre")}
                        error={errors.nombre}
                        placeholder="Tu nombre"
                        isRequired
                        disabled={isLoading}
                        className={AUTH_INPUT_MOBILE}
                    />
                    <Input
                        variant="premium"
                        type="text"
                        name="family-name"
                        autoComplete="family-name"
                        label="Apellidos"
                        size="sm"
                        value={formData.apellidos}
                        onChange={handleInputChange("apellidos")}
                        error={errors.apellidos}
                        placeholder="Tus apellidos"
                        isRequired
                        disabled={isLoading}
                        className={AUTH_INPUT_MOBILE}
                    />
                </div>

                <Input
                    variant="premium"
                    type="email"
                    name="email"
                    autoComplete="email"
                    label="Correo electrónico"
                    size="sm"
                    value={formData.email}
                    onChange={handleInputChange("email")}
                    error={errors.email}
                    placeholder="tu@correo.com"
                    isRequired
                    disabled={isLoading}
                    className={AUTH_INPUT_MOBILE}
                />

                <Input
                    variant="premium"
                    type="password"
                    name="new-password"
                    autoComplete="new-password"
                    label="Contraseña"
                    size="sm"
                    value={formData.password}
                    onChange={handleInputChange("password")}
                    error={errors.password}
                    helperText={PASSWORD_REQUIREMENTS_HINT}
                    placeholder={AUTH_REGISTER_COPY.passwordPlaceholder}
                    isRequired
                    disabled={isLoading}
                    className={AUTH_INPUT_MOBILE}
                />

                <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isLoading}
                    disabled={isLoading}
                    className={`w-full ${AUTH_SUBMIT_MOBILE}`}
                >
                    {isLoading ? AUTH_REGISTER_COPY.submitting : AUTH_REGISTER_COPY.submit}
                </Button>

                <p className={`text-center ${AUTH_FIELD_HINT}`}>{AUTH_REGISTER_COPY.athlete}</p>

                <div className={`text-center ${AUTH_LINK_MUTED}`}>
                    {AUTH_REGISTER_COPY.hasAccount}{" "}
                    <button
                        type="button"
                        onClick={handleLogin}
                        className={`${AUTH_LINK} disabled:opacity-50`}
                        disabled={isLoading}
                    >
                        {AUTH_REGISTER_COPY.login}
                    </button>
                </div>
            </form>
        </div>
    );
};
