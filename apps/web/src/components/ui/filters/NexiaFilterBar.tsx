/**
 * NexiaFilterBar.tsx — Barra de filtros: buscador, segmento, selectores y limpiar.
 * Contexto: F1-UI0. Compone SearchBar, TabsBar, FormSelect y Button, que ya viven en components/ui.
 * Notas de mantenimiento: es controlada. «Limpiar» es ghost y solo se pinta si hay
 * `onClear`: sin filtro activo no hay nada que limpiar. Si la barra solo tiene
 * buscador, «Limpiar» va en su misma fila. El recuento se anuncia en aria-live polite.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/buttons/Button";
import { FormSelect, type SelectOption } from "@/components/ui/forms/FormSelect";
import { SearchBar } from "@/components/ui/forms/SearchBar";
import { TabsBar } from "@/components/ui/tabs/TabsBar";
import {
    NEXIA_FILTER_BAR,
    NEXIA_FILTER_CLEAR,
    NEXIA_FILTER_FIELDS,
    NEXIA_FILTER_RESULT,
    NEXIA_FILTER_SEARCH,
    NEXIA_FILTER_SEGMENTS,
    NEXIA_FILTER_SELECT,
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
    options: SelectOption[];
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

export const NexiaFilterBar: React.FC<NexiaFilterBarProps> = ({
    search,
    segments,
    selects,
    onClear,
    clearLabel = "Limpiar filtros",
    resultLabel,
    className,
}) => {
    const hasSelects = selects != null && selects.length > 0;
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
            {hasSelects ? (
                <div className={NEXIA_FILTER_FIELDS}>
                    {selects?.map((select) => (
                        <div key={select.id} className={NEXIA_FILTER_SELECT}>
                            <FormSelect
                                id={select.id}
                                label={select.label}
                                value={select.value}
                                options={select.options}
                                placeholder={select.placeholder}
                                size="sm"
                                onChange={(event) => select.onChange(event.target.value)}
                            />
                        </div>
                    ))}
                    {clearButton}
                </div>
            ) : null}
            {resultLabel ? (
                <p className={NEXIA_FILTER_RESULT} aria-live="polite" aria-atomic="true">
                    {resultLabel}
                </p>
            ) : null}
        </div>
    );
};
