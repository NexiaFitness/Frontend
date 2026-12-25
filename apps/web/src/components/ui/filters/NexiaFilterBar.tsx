/**
 * NexiaFilterBar.tsx — Barra de filtros: buscador, segmento, selectores y limpiar.
 * Contexto: F1-UI0. Compone SearchBar, TabsBar, FormCombobox y Button.
 * El selector es el de la app: el select nativo abre el menú del sistema.
 * Notas de mantenimiento: es controlada. «Limpiar» es ghost y solo se pinta si hay
 * `onClear`: sin filtro activo no hay nada que limpiar. Si la barra solo tiene
 * buscador, «Limpiar» va en su misma fila. El recuento se anuncia en aria-live polite.
 * Bajo lg los selectores pasan a la hoja Filtros; búsqueda y segmentos siguen a la vista.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/Button";
import { FormCombobox } from "@/components/ui/forms/FormCombobox";
import { FormField } from "@/components/ui/forms/FormField";
import type { ComboboxOption } from "@/components/ui/forms/FormCombobox";
import { SearchBar } from "@/components/ui/forms/SearchBar";
import { TabsBar } from "@/components/ui/tabs/TabsBar";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { MobileFilterSheet } from "./MobileFilterSheet";
import {
    NEXIA_FILTER_BAR,
    NEXIA_FILTER_CLEAR,
    NEXIA_FILTER_FIELDS,
    NEXIA_FILTER_RESULT,
    NEXIA_FILTER_SEARCH,
    NEXIA_FILTER_SEGMENTS,
    NEXIA_FILTER_SELECT,
    NEXIA_FILTER_SELECT_TRIGGER,
} from "./filterBarPresentation";

export interface NexiaFilterSearch {
    value: string;
    onChange: (value: string) => void;
    label: string;
    placeholder?: string;
}

export interface NexiaFilterSegments {
    ariaLabel: string;
    items: { id: string; label: string }[];
    value: string;
    onChange: (id: string) => void;
}

export interface NexiaFilterSelect {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: ComboboxOption[];
    placeholder?: string;
}

export interface NexiaFilterBarProps {
    search?: NexiaFilterSearch;
    segments?: NexiaFilterSegments;
    selects?: NexiaFilterSelect[];
    onClear?: () => void;
    clearLabel?: string;
    resultLabel?: string;
    className?: string;
}

function selectIsActive(select: NexiaFilterSelect): boolean {
    return select.value !== "";
}

function FilterSelectFields({ selects }: { selects: NexiaFilterSelect[] }) {
    return (
        <>
            {selects.map((select) => (
                <div key={select.id} className={NEXIA_FILTER_SELECT}>
                    <FormField label={select.label} htmlFor={select.id} variant="premium">
                        <FormCombobox
                            id={select.id}
                            ariaLabel={select.label}
                            value={select.value}
                            options={select.options}
                            placeholder={select.placeholder}
                            size="sm"
                            variant="premium"
                            buttonClassName={NEXIA_FILTER_SELECT_TRIGGER}
                            onChange={select.onChange}
                        />
                    </FormField>
                </div>
            ))}
        </>
    );
}

export const NexiaFilterBar: React.FC<NexiaFilterBarProps> = ({
    search,
    segments,
    selects,
    onClear,
    clearLabel = "Limpiar filtros",
    resultLabel,
    className,
}) => {
    const isLg = useIsLgViewport();
    const hasSelects = selects != null && selects.length > 0;
    const activeSelectCount = selects?.filter(selectIsActive).length ?? 0;
    const clearButton = onClear ? (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            className={cn(NEXIA_FILTER_CLEAR, !hasSelects && "sm:w-auto")}
            onClick={onClear}
        >
            {clearLabel}
        </Button>
    ) : null;
    const clearBesideSearch = clearButton != null && !hasSelects;

    return (
        <div
            className={cn(NEXIA_FILTER_BAR, className)}
            role={search ? "search" : undefined}
            aria-label="Filtros"
        >
            {search ? (
                <div className={clearBesideSearch ? "flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center" : undefined}>
                    <div className={NEXIA_FILTER_SEARCH}>
                        <SearchBar
                            value={search.value}
                            onChange={search.onChange}
                            ariaLabel={search.label}
                            placeholder={search.placeholder}
                            className="sm:ml-0"
                        />
                    </div>
                    {clearBesideSearch ? clearButton : null}
                </div>
            ) : null}
            {segments ? (
                <TabsBar
                    className={NEXIA_FILTER_SEGMENTS}
                    ariaLabel={segments.ariaLabel}
                    items={segments.items}
                    value={segments.value}
                    onChange={segments.onChange}
                    distribute="content"
                />
            ) : null}
            {hasSelects && selects ? (
                <>
                    <MobileFilterSheet
                        activeCount={activeSelectCount}
                        onClear={isLg ? undefined : onClear}
                        clearLabel={clearLabel}
                    >
                        <div className={NEXIA_FILTER_FIELDS}>
                            <FilterSelectFields selects={selects} />
                        </div>
                    </MobileFilterSheet>
                    {isLg ? clearButton : null}
                </>
            ) : null}
            {resultLabel ? (
                <p className={NEXIA_FILTER_RESULT} aria-live="polite" aria-atomic="true">
                    {resultLabel}
                </p>
            ) : null}
        </div>
    );
};
