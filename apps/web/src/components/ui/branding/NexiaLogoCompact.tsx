/**
 * NexiaLogoCompact — Versión compacta del logotipo NEXIA.
 *
 * Uso:
 * - Diseñado para la navbar unificada (AppNavbar y componentes de navbar).
 * - Escala automáticamente al alto de la navbar sin desbordar.
 * - Usa versión optimizada del logo en Cloudinary para mayor claridad.
 * - Permite superponer un acento visual en la I y la A sin alterar el wordmark base.
 *
 * @author
 * Frontend Team
 * @since v1.0.0
 * @updated v1.4.0 - Imagen optimizada y control de altura
 */

import React from "react";
import clsx from "clsx";

interface NexiaLogoCompactProps {
    className?: string;
    glowClassName?: string;
}

export const NexiaLogoCompact: React.FC<NexiaLogoCompactProps> = ({ className, glowClassName }) => {
    return (
        <span className={clsx("relative isolate inline-block leading-none", className)}>
            {glowClassName && <span className={glowClassName} aria-hidden="true" />}
            <img
                src="/assets/NEXIA-LOGO.png"
                alt="NEXIA Fitness"
                className="relative z-10 block h-full max-h-[60px] w-full object-contain lg:max-h-[80px]"
            />
        </span>
    );
};
