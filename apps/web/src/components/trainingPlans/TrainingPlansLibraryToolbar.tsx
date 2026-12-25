/**
 * TrainingPlansLibraryToolbar.tsx — Filtros de planificación y plantillas.
 * Contexto: recuentos y búsqueda a la vista; objetivo, nivel y fechas en hoja bajo lg.
 * Notas de mantenimiento: escritorio conserva la toolbar completa. Extraído de TrainingPlansPage
 * para no pasar el tope de líneas de esa vista.
 * @author Frontend Team
 * @since 2026-12-25
 */

import { Search } from "lucide-react";
import { FormCombobox, DatePickerButton, Input } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { MobileFilterSheet } from "@/components/ui/filters/MobileFilterSheet";
import {
    PLAN_STATUS_FILTER_OPTIONS,
    PLANNING_LIBRARY_COPY,
    TEMPLATE_LEVEL_FILTER_OPTIONS,
    TEMPLATE_LIBRARY_SEARCH_ICON,
    TEMPLATE_LIBRARY_SEARCH_INPUT,
    TEMPLATE_LIBRARY_SEARCH_WRAP,
    TEMPLATE_LIBRARY_TOOLBAR,
    templateLibraryFilterChipClass,
    templateLibraryFilterCountClass,
} from "./templateLibraryPresentation";

interface ChipOption {
    value: string;
    label: string;
}

function FilterChips({
    ariaLabel,
    options,
    value,
    counts,
    onChange,
}: {
    ariaLabel: string;
    options: readonly ChipOption[];
    value: string;
    counts: Record<string, number>;
    onChange: (value: string) => void;
}) {
    return (
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={ariaLabel}>
            {options.map((option) => {
                const active = value === option.value;
                return (
                    <button
                        key={option.value}
                        type="button"
                        onClick={() => onChange(option.value)}
                        className={templateLibraryFilterChipClass(active)}
                        aria-pressed={active}
                    >
                        <span>{option.label}</span>
                        <span className={templateLibraryFilterCountClass(active)}>
                            {counts[option.value] ?? 0}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}

function DateRangeFields({
    dateFrom,
    dateTo,
    fromLabel,
    toLabel,
    onDateFromChange,
    onDateToChange,
}: {
    dateFrom: string;
    dateTo: string;
    fromLabel: string;
    toLabel: string;
    onDateFromChange: (value: string) => void;
    onDateToChange: (value: string) => void;
}) {
    return (
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <DatePickerButton
                label="Desde"
                value={dateFrom}
                onChange={onDateFromChange}
                aria-label={fromLabel}
            />
            <span className="text-sm text-muted-foreground">–</span>
            <DatePickerButton
                label="Hasta"
                value={dateTo}
                onChange={onDateToChange}
                aria-label={toLabel}
            />
        </div>
    );
}

export function TrainingPlansPlanningToolbar({
    statusFilter,
    statusCounts,
    goalFilter,
    goalOptions,
    dateFrom,
    dateTo,
    search,
    onStatusChange,
    onGoalChange,
    onDateFromChange,
    onDateToChange,
    onSearchChange,
    onClearSecondary,
}: {
    statusFilter: string;
    statusCounts: Record<(typeof PLAN_STATUS_FILTER_OPTIONS)[number]["value"], number>;
    goalFilter: string;
    goalOptions: { value: string; label: string }[];
    dateFrom: string;
    dateTo: string;
    search: string;
    onStatusChange: (value: string) => void;
    onGoalChange: (value: string) => void;
    onDateFromChange: (value: string) => void;
    onDateToChange: (value: string) => void;
    onSearchChange: (value: string) => void;
    onClearSecondary: () => void;
}) {
    const secondaryCount =
        (goalFilter !== "all" ? 1 : 0) + (dateFrom ? 1 : 0) + (dateTo ? 1 : 0);

    return (
        <div className={TEMPLATE_LIBRARY_TOOLBAR}>
            <NexiaGlassAccentRim />
            <FilterChips
                ariaLabel="Filtrar por estado del plan"
                options={PLAN_STATUS_FILTER_OPTIONS}
                value={statusFilter}
                counts={statusCounts}
                onChange={onStatusChange}
            />
            <MobileFilterSheet
                activeCount={secondaryCount}
                onClear={secondaryCount > 0 ? onClearSecondary : undefined}
            >
                <div className="h-9 w-full min-w-0 sm:w-44 sm:min-w-[11rem]">
                    <FormCombobox
                        value={goalFilter}
                        onChange={onGoalChange}
                        options={goalOptions}
                        placeholder="Todos"
                        size="sm"
                        className="w-full"
                        ariaLabel="Filtrar por objetivo del plan"
                    />
                </div>
                <DateRangeFields
                    dateFrom={dateFrom}
                    dateTo={dateTo}
                    fromLabel="Plan vigente desde"
                    toLabel="Plan vigente hasta"
                    onDateFromChange={onDateFromChange}
                    onDateToChange={onDateToChange}
                />
            </MobileFilterSheet>
            <div className={TEMPLATE_LIBRARY_SEARCH_WRAP}>
                <Search className={TEMPLATE_LIBRARY_SEARCH_ICON} aria-hidden />
                <Input
                    type="text"
                    size="sm"
                    placeholder={PLANNING_LIBRARY_COPY.searchPlaceholder}
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className={TEMPLATE_LIBRARY_SEARCH_INPUT}
                    aria-label="Buscar plan o cliente"
                />
            </div>
        </div>
    );
}

export function TrainingPlansTemplatesToolbar({
    levelFilter,
    levelCounts,
    goalFilter,
    goalOptions,
    dateFrom,
    dateTo,
    search,
    onLevelChange,
    onGoalChange,
    onDateFromChange,
    onDateToChange,
    onSearchChange,
    onClearSecondary,
}: {
    levelFilter: string;
    levelCounts: Record<string, number>;
    goalFilter: string;
    goalOptions: { value: string; label: string }[];
    dateFrom: string;
    dateTo: string;
    search: string;
    onLevelChange: (value: string) => void;
    onGoalChange: (value: string) => void;
    onDateFromChange: (value: string) => void;
    onDateToChange: (value: string) => void;
    onSearchChange: (value: string) => void;
    onClearSecondary: () => void;
}) {
    const secondaryCount =
        (goalFilter !== "all" ? 1 : 0) + (dateFrom ? 1 : 0) + (dateTo ? 1 : 0);

    return (
        <div className={TEMPLATE_LIBRARY_TOOLBAR}>
            <NexiaGlassAccentRim />
            <FilterChips
                ariaLabel="Filtrar por nivel de plantilla"
                options={TEMPLATE_LEVEL_FILTER_OPTIONS}
                value={levelFilter}
                counts={levelCounts}
                onChange={onLevelChange}
            />
            <MobileFilterSheet
                activeCount={secondaryCount}
                onClear={secondaryCount > 0 ? onClearSecondary : undefined}
            >
                <div className="h-9 w-full min-w-0 sm:w-44 sm:min-w-[11rem]">
                    <FormCombobox
                        value={goalFilter}
                        onChange={onGoalChange}
                        options={goalOptions}
                        placeholder="Todos"
                        size="sm"
                        className="w-full"
                        ariaLabel="Filtrar por objetivo de plantilla"
                    />
                </div>
                <DateRangeFields
                    dateFrom={dateFrom}
                    dateTo={dateTo}
                    fromLabel="Plantilla creada desde"
                    toLabel="Plantilla creada hasta"
                    onDateFromChange={onDateFromChange}
                    onDateToChange={onDateToChange}
                />
            </MobileFilterSheet>
            <div className={TEMPLATE_LIBRARY_SEARCH_WRAP}>
                <Search className={TEMPLATE_LIBRARY_SEARCH_ICON} aria-hidden />
                <Input
                    type="text"
                    size="sm"
                    placeholder="Buscar plantilla..."
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className={TEMPLATE_LIBRARY_SEARCH_INPUT}
                    aria-label="Buscar plantilla"
                />
            </div>
        </div>
    );
}
