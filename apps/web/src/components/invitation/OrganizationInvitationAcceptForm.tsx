/**
 * Aceptar una invitación a una empresa. No pregunta «¿Cómo trabajas?»:
 * el puesto ya viene en la invitación y no se crea Mi espacio.
 */

import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/buttons";
import { Checkbox, Input } from "@/components/ui/forms";
import { ServerErrorBanner } from "@/components/ui/feedback";
import {
    AUTH_INPUT_MOBILE,
    AUTH_LINK,
    AUTH_SUBMIT_MOBILE,
} from "@/components/auth/authFormPresentation";
import {
    loginSuccess,
    PASSWORD_REQUIREMENTS_HINT,
    useAcceptOrganizationInvitationMutation,
    useValidateOrganizationInvitationQuery,
} from "@nexia/shared";
import type { AppDispatch, RootState } from "@nexia/shared/store";
import { organizationInvitationInvalidMessage } from "./organizationInvitationPresentation";

interface OrganizationInvitationAcceptFormProps {
    token: string | null;
}

export const OrganizationInvitationAcceptForm: React.FC<
    OrganizationInvitationAcceptFormProps
> = ({ token }) => {
    const dispatch = useDispatch<AppDispatch>();
    const currentUser = useSelector((state: RootState) => state.auth.user);
    const navigate = useNavigate();
    const [nombre, setNombre] = React.useState("");
    const [apellidos, setApellidos] = React.useState("");
    const [password, setPassword] = React.useState("");
    const [tosAccepted, setTosAccepted] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const { data, isFetching, isError } = useValidateOrganizationInvitationQuery(
        token ?? "",
        { skip: !token },
    );
    const [accept, { isLoading }] = useAcceptOrganizationInvitationMutation();

    if (!token) {
        return (
            <div className="space-y-4 text-center">
                <h1 className="text-xl font-bold text-foreground">Invitación no válida</h1>
                <p className="text-sm text-muted-foreground">
                    Falta el enlace. Revisa el correo de la invitación.
                </p>
            </div>
        );
    }

    if (isFetching) {
        return <p className="text-sm text-muted-foreground">Comprobando la invitación…</p>;
    }

    if (isError || !data?.valid) {
        return (
            <div className="space-y-4 text-center">
                <h1 className="text-xl font-bold text-foreground">Invitación no disponible</h1>
                <p className="text-sm text-muted-foreground">
                    {organizationInvitationInvalidMessage(data?.reason)}
                </p>
            </div>
        );
    }

    const submit = async (event: React.FormEvent) => {
        event.preventDefault();
        setError(null);
        if (!tosAccepted) {
            setError("Debes aceptar los términos.");
            return;
        }
        if (!data.user_exists) {
            if (!nombre.trim() || !apellidos.trim()) {
                setError("El nombre y los apellidos son obligatorios.");
                return;
            }
            if (password.length < 8) {
                setError(PASSWORD_REQUIREMENTS_HINT);
                return;
            }
        }
        try {
            const response = await accept({
                token,
                tos_accepted: true,
                nombre,
                apellidos,
                ...(data.user_exists ? {} : { password }),
            }).unwrap();
            dispatch(
                loginSuccess({
                    user: response.user,
                    token: response.access_token,
                    refreshToken: response.refresh_token,
                }),
            );
            navigate("/dashboard", { replace: true });
        } catch (caught) {
            const detail = (caught as { data?: { detail?: string } })?.data?.detail;
            setError(
                typeof detail === "string"
                    ? detail
                    : "No se ha podido aceptar la invitación.",
            );
        }
    };

    return (
        <form onSubmit={submit} className="space-y-5" noValidate>
            <div className="text-center">
                <h1 className="text-xl font-bold text-foreground sm:text-2xl">
                    Únete a {data.organization_name}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Entras como {data.role_label}.
                </p>
            </div>
            <ServerErrorBanner error={error} onDismiss={() => setError(null)} />
            {data.user_exists &&
            currentUser?.email?.toLowerCase() !== data.email?.toLowerCase() ? (
                <p className="text-sm text-muted-foreground">
                    {currentUser
                        ? `Esta invitación es para ${data.email}. Cierra sesión e inicia con esa cuenta.`
                        : `Ya hay una cuenta con ${data.email}. Inicia sesión y vuelve a este enlace para aceptar.`}
                </p>
            ) : data.user_exists ? null : (
                <>
                    <Input
                        variant="premium"
                        type="text"
                        label="Nombre"
                        size="sm"
                        value={nombre}
                        onChange={(event) => setNombre(event.target.value)}
                        isRequired
                        disabled={isLoading}
                        className={AUTH_INPUT_MOBILE}
                    />
                    <Input
                        variant="premium"
                        type="text"
                        label="Apellidos"
                        size="sm"
                        value={apellidos}
                        onChange={(event) => setApellidos(event.target.value)}
                        isRequired
                        disabled={isLoading}
                        className={AUTH_INPUT_MOBILE}
                    />
                    <Input
                        variant="premium"
                        type="password"
                        label="Contraseña"
                        size="sm"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder={PASSWORD_REQUIREMENTS_HINT}
                        isRequired
                        disabled={isLoading}
                        className={AUTH_INPUT_MOBILE}
                    />
                </>
            )}
            <Checkbox
                label="Acepto los términos"
                checked={tosAccepted}
                onChange={(event) => setTosAccepted(event.target.checked)}
                disabled={isLoading}
            />
            <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isLoading}
                disabled={isLoading}
                className={`w-full ${AUTH_SUBMIT_MOBILE}`}
            >
                Aceptar invitación
            </Button>
            {currentUser?.email?.toLowerCase() === data.email?.toLowerCase() ? null : (
                <button
                    type="button"
                    className={AUTH_LINK}
                    onClick={() =>
                        navigate("/auth/login", {
                            state: {
                                email: data.email,
                                from: `/invitation/organizacion?token=${token}`,
                            },
                        })
                    }
                >
                    Ya tengo cuenta
                </button>
            )}
        </form>
    );
};
