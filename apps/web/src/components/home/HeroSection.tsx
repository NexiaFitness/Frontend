/**
 * HeroSection.tsx — Portada comercial de NEXIA.
 * Contexto: Home compone este bloque bajo la variante superpuesta de la navbar pública.
 * Mantenimiento: La foto es decorativa. El título, el mensaje y el registro son contenido HTML.
 * @author Frontend Team
 * @since v4.5.0
 */

import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ROUTES } from "@nexia/shared/config/constants";
import { cn } from "@/lib/utils";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import {
    HERO_DESKTOP_MEDIA,
    HERO_IMAGE_PRIORITY,
    HERO_MEDIA,
    HERO_COPY,
    heroStyles,
} from "./heroPresentation";

interface HeroSectionProps {
    reserveInstallChipSpace?: boolean;
}

export function HeroSection({ reserveInstallChipSpace = false }: HeroSectionProps) {
    return (
        <section
            className={cn(heroStyles.hero, reserveInstallChipSpace && heroStyles.withInstallChip)}
            aria-labelledby="landing-hero-title"
        >
            <picture className={heroStyles.picture} aria-hidden="true">
                <source media={HERO_DESKTOP_MEDIA} srcSet={HERO_MEDIA.wide} />
                <img
                    className={heroStyles.image}
                    src={HERO_MEDIA.portrait}
                    alt=""
                    {...HERO_IMAGE_PRIORITY}
                />
            </picture>

            <div className={heroStyles.content}>
                <h1 className={heroStyles.title} id="landing-hero-title">
                    <span>{HERO_COPY.titleLead}</span>{" "}
                    <span>
                        {HERO_COPY.titleCloseLead}{" "}
                        <span className={heroStyles.titleAccent}>{HERO_COPY.titleCloseAccent}</span>
                    </span>
                </h1>
                <p className={heroStyles.description}>{HERO_COPY.description}</p>
                <Link className={buttonClass("primary", "md", heroStyles.cta)} to={ROUTES.REGISTER}>
                    {HERO_COPY.cta}
                    <ArrowRight className={heroStyles.ctaArrow} aria-hidden="true" focusable="false" />
                </Link>
            </div>
        </section>
    );
}
