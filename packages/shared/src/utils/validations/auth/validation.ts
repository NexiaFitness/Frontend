/**
 * Utilidades de validación reutilizables para formularios
 * Extraídas del LoginForm existente y centralizadas
 * Usado en todos los formularios: Auth, Client Onboarding, Training Planning, etc.
 * 
 * Mantener todas las reglas de validación aquí garantiza consistencia
 * entre web y mobile, y facilita cambios futuros (ej. requisitos de seguridad).
 *
 * @author Nelson
 * @since v1.0.0
 * @updated v2.2.0 - Añadido validateChangePasswordForm
 * @updated v6.2.2 - El alta no pide confirmar la contraseña. Reset y cambio sí.
 */

// Constantes de validación
export const EMAIL_REGEX = /\S+@\S+\.\S+/;
export const PASSWORD_MIN_LENGTH = 8;

/** Texto de ayuda reutilizable en formularios de contraseña nueva. */
export const PASSWORD_REQUIREMENTS_HINT =
    "Mínimo 8 caracteres, con mayúscula, minúscula y número";

// Tipos para resultados de validación
export interface ValidationResult {
    isValid: boolean;
    errors: Record<string, string>;
}

// Validadores individuales reutilizables
export const validateEmail = (email: string): string | undefined => {
    if (!email) {
        return "El correo es obligatorio";
    }
    if (!EMAIL_REGEX.test(email)) {
        return "Introduce un correo válido";
    }
    return undefined;
};

export const validatePasswordRequired = (password: string): string | undefined => {
    if (!password) {
        return "La contraseña es obligatoria";
    }
    return undefined;
};

export const validatePassword = (password: string): string | undefined => {
    const requiredError = validatePasswordRequired(password);
    if (requiredError) return requiredError;

    if (password.length < PASSWORD_MIN_LENGTH) {
        return `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres`;
    }
    if (!/[A-Z]/.test(password)) {
        return "La contraseña debe incluir al menos una mayúscula";
    }
    if (!/[a-z]/.test(password)) {
        return "La contraseña debe incluir al menos una minúscula";
    }
    if (!/\d/.test(password)) {
        return "La contraseña debe incluir al menos un número";
    }
    return undefined;
};

export const validateConfirmPassword = (
    password: string,
    confirmPassword: string
): string | undefined => {
    if (!confirmPassword) {
        return "Confirma tu contraseña";
    }
    if (password !== confirmPassword) {
        return "Las contraseñas no coinciden";
    }
    return undefined;
};

export const validateRequired = (
    value: string,
    fieldName: string
): string | undefined => {
    if (!value?.trim()) {
        return `${fieldName} es obligatorio`;
    }
    return undefined;
};

export const validateName = (nombre: string): string | undefined => {
    return validateRequired(nombre, "El nombre");
};

export const validateLastName = (apellidos: string): string | undefined => {
    if (!apellidos?.trim()) {
        return "Los apellidos son obligatorios";
    }
    return undefined;
};

export const validateRole = (role: string): string | undefined => {
    if (!role) {
        return "Selecciona tu tipo de cuenta";
    }
    if (role !== "athlete" && role !== "trainer") {
        return "Tipo de cuenta no válido";
    }
    return undefined;
};

// Validadores de formularios específicos
export const validateLoginForm = (formData: {
    email: string;
    password: string;
}): ValidationResult => {
    const errors: Record<string, string> = {};

    const emailError = validateEmail(formData.email);
    if (emailError) errors.email = emailError;

    const passwordError = validatePasswordRequired(formData.password);
    if (passwordError) errors.password = passwordError;

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

export const validateRegisterForm = (formData: {
    email: string;
    password: string;
    nombre: string;
    apellidos: string;
    role: string;
    work_mode?: "independent" | "center";
    organization_name?: string;
}): ValidationResult => {
    const errors: Record<string, string> = {};

    const emailError = validateEmail(formData.email);
    if (emailError) errors.email = emailError;

    const passwordError = validatePassword(formData.password);
    if (passwordError) errors.password = passwordError;

    const nombreError = validateName(formData.nombre);
    if (nombreError) errors.nombre = nombreError;

    const apellidosError = validateLastName(formData.apellidos);
    if (apellidosError) errors.apellidos = apellidosError;

    const roleError = validateRole(formData.role);
    if (roleError) errors.role = roleError;

    if (formData.work_mode === "center" && !formData.organization_name?.trim()) {
        errors.organization_name = "El nombre de la empresa es obligatorio";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

export const validateForgotPasswordForm = (formData: {
    email: string;
}): ValidationResult => {
    const errors: Record<string, string> = {};

    const emailError = validateEmail(formData.email);
    if (emailError) errors.email = emailError;

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

export const validateResetPasswordForm = (formData: {
    token: string;
    newPassword: string;
    confirmPassword: string;
}): ValidationResult => {
    const errors: Record<string, string> = {};

    // Validar token
    if (!formData.token?.trim()) {
        errors.token = "Token de recuperación es obligatorio";
    }

    // Validar nueva contraseña
    const passwordError = validatePassword(formData.newPassword);
    if (passwordError) errors.newPassword = passwordError;

    // Validar confirmación de contraseña
    const confirmPasswordError = validateConfirmPassword(
        formData.newPassword,
        formData.confirmPassword
    );
    if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

export const validateChangePasswordForm = (formData: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}): ValidationResult => {
    const errors: Record<string, string> = {};

    // Validar contraseña actual
    if (!formData.currentPassword?.trim()) {
        errors.currentPassword = "La contraseña actual es obligatoria";
    }

    // Validar nueva contraseña
    const passwordError = validatePassword(formData.newPassword);
    if (passwordError) errors.newPassword = passwordError;

    // Validar confirmación de contraseña
    const confirmPasswordError = validateConfirmPassword(
        formData.newPassword,
        formData.confirmPassword
    );
    if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};

export const validateInvitationAcceptForm = (formData: {
    password: string;
    confirmPassword: string;
    nombre: string;
    apellidos: string;
    tosAccepted: boolean;
    confirmTrainerSwitch: boolean;
    requiresPassword: boolean;
    requiresTrainerSwitch: boolean;
}): ValidationResult => {
    const errors: Record<string, string> = {};

    const nombreError = validateName(formData.nombre);
    if (nombreError) errors.nombre = nombreError;

    if (formData.requiresPassword) {
        const passwordError = validatePassword(formData.password);
        if (passwordError) errors.password = passwordError;

        const confirmPasswordError = validateConfirmPassword(
            formData.password,
            formData.confirmPassword,
        );
        if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;
    }

    if (!formData.tosAccepted) {
        errors.tosAccepted = "Debes aceptar los términos y condiciones";
    }

    if (formData.requiresTrainerSwitch && !formData.confirmTrainerSwitch) {
        errors.confirmTrainerSwitch = "Debes confirmar el cambio de entrenador";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
    };
};
