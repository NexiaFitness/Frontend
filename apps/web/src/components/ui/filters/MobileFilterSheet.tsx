/**
 * MobileFilterSheet.tsx — En móvil, los filtros secundarios viven en una hoja.
 * Contexto: la barra deja a la vista búsqueda y recuentos; tipo, fechas y selectores no ocupan la primera pantalla.
 * Notas de mantenimiento: desde lg pinta los hijos en línea y no monta la hoja. Escritorio no cambia.
 * @author Frontend Team
 * @since 2026-12-25
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/buttons/Button";
import { BottomSheet } from "@/components/ui/layout/BottomSheet";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { NEXIA_FILTER_SHEET_TRIGGER } from "./filterBarPresentation";

export interface MobileFilterSheetProps {
    activeCount?: number;
    children: React.ReactNode;
    onClear?: () => void;
    clearLabel?: string;
}

export const MobileFilterSheet: React.FC<MobileFilterSheetProps> = ({
    activeCount = 0,
    children,
    onClear,
    clearLabel = "Limpiar filtros",
}) => {
    const isLg = useIsLgViewport();
    const [open, setOpen] = useState(false);

    if (isLg) {
        return <>{children}</>;
    }

    const label = activeCount > 0 ? `Filtros · ${activeCount}` : "Filtros";

    return (
        <>
            <Button
                type="button"
                variant="outline"
                className={NEXIA_FILTER_SHEET_TRIGGER}
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => setOpen(true)}
            >
                {label}
            </Button>
            <BottomSheet
                isOpen={open}
                onClose={() => setOpen(false)}
                title="Filtros"
                footer={
                    <div className="flex flex-col gap-2">
                        {onClear ? (
                            <Button type="button" variant="ghost" className="min-h-touch w-full" onClick={onClear}>
                                {clearLabel}
                            </Button>
                        ) : null}
                        <Button type="button" className="min-h-touch w-full" onClick={() => setOpen(false)}>
                            Ver resultados
                        </Button>
                    </div>
                }
            >
                <div className="flex flex-col gap-3">{children}</div>
            </BottomSheet>
        </>
    );
};
