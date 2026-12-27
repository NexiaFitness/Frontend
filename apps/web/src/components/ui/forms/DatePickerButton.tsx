/**
 * DatePickerButton — Botón desplegable para selección de fecha
 *
 * Popover con portal + position fixed (paridad FormCombobox) para no quedar
 * recortado por ancestros overflow-hidden (glass cards del constructor).
 * `max` (YYYY-MM-DD) cierra días posteriores: el calendario de la app sustituye
 * al input nativo, cuyo icono no respeta el tema oscuro.
 */

import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { es } from "react-day-picker/locale";
import "react-day-picker/style.css";
import { cn } from "@/lib/utils";
import type { PlatformFormControlVariant } from "./platformFormPresentation";
import { platformFormControlClass } from "./platformFormPresentation";

export interface DatePickerButtonProps {
    /** Etiqueta visible (ej. "Desde", "Hasta", "Seleccionar fecha") */
    label: string;
    /** Valor en formato YYYY-MM-DD */
    value: string;
    /** Callback al seleccionar fecha */
    onChange: (value: string) => void;
    /** Deshabilitado */
    disabled?: boolean;
    /** Clases adicionales */
    className?: string;
    /** aria-label para accesibilidad */
    "aria-label"?: string;
    /** form = trigger ancho tipo campo; default = chip compacto */
    variant?: "default" | "form";
    /** Estilo control (premium = paridad modales) — aplica en variant form */
    controlVariant?: PlatformFormControlVariant;
    /** Último día seleccionable, YYYY-MM-DD. Ese día queda incluido. */
    max?: string;
    /** Primer día seleccionable, YYYY-MM-DD. Ese día queda incluido. */
    min?: string;
    id?: string;
}

type PopoverCoords = { top: number; left: number; width: number };

function formatDisplayDate(value: string): string {
    if (!value) return "";
    const d = new Date(value + "T12:00:00");
    return d.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
}

function toDate(value: string): Date | undefined {
    if (!value) return undefined;
    const d = new Date(value + "T12:00:00");
    return isNaN(d.getTime()) ? undefined : d;
}

function toYYYYMMDD(d: Date): string {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

const VIEWPORT_PAD = 8;

/** Bajo `sm` cada día mide 44 px: siete columnas y el marco no caben en los 280 de escritorio. */
function calendarSize(): { minWidth: number; height: number } {
    if (window.innerWidth >= 640) return { minWidth: 280, height: 320 };
    return { minWidth: Math.min(334, window.innerWidth - VIEWPORT_PAD * 2), height: 440 };
}

export const DatePickerButton: React.FC<DatePickerButtonProps> = ({
    label,
    value,
    onChange,
    disabled = false,
    className,
    "aria-label": ariaLabel,
    variant = "default",
    controlVariant = "default",
    max,
    min,
    id,
}) => {
    const [open, setOpen] = useState(false);
    const [month, setMonth] = useState<Date>(toDate(value) ?? new Date());
    const [coords, setCoords] = useState<PopoverCoords>({ top: 0, left: 0, width: 280 });
    const containerRef = useRef<HTMLDivElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);

    const selectedDate = toDate(value);
    const maxDate = toDate(max ?? "");
    const minDate = toDate(min ?? "");
    const displayText = value ? formatDisplayDate(value) : label;
    const triggerAriaLabel = ariaLabel ?? (value ? `${label}: ${displayText}` : label);

    const updatePopoverPosition = useCallback(() => {
        const el = containerRef.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const gap = 4;
        const size = calendarSize();
        const popoverWidth = Math.max(size.minWidth, r.width);
        const belowTop = r.bottom + gap;
        const spaceBelow = window.innerHeight - belowTop - VIEWPORT_PAD;
        const spaceAbove = r.top - VIEWPORT_PAD;
        const preferBelow = spaceBelow >= Math.min(size.height, spaceAbove);
        const top = preferBelow ? belowTop : Math.max(VIEWPORT_PAD, r.top - gap - size.height);
        let left = r.left;
        if (left + popoverWidth > window.innerWidth - VIEWPORT_PAD) {
            left = Math.max(VIEWPORT_PAD, window.innerWidth - VIEWPORT_PAD - popoverWidth);
        }
        setCoords({ top, left, width: popoverWidth });
    }, []);

    useLayoutEffect(() => {
        if (!open) return;
        updatePopoverPosition();
        const onReposition = () => updatePopoverPosition();
        window.addEventListener("resize", onReposition);
        window.addEventListener("scroll", onReposition, true);
        return () => {
            window.removeEventListener("resize", onReposition);
            window.removeEventListener("scroll", onReposition, true);
        };
    }, [open, updatePopoverPosition]);

    useEffect(() => {
        if (!open) return;
        const handlePointerDown = (e: PointerEvent) => {
            const t = e.target as Node;
            if (containerRef.current?.contains(t)) return;
            if (popoverRef.current?.contains(t)) return;
            setOpen(false);
        };
        document.addEventListener("pointerdown", handlePointerDown);
        return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, [open]);

    // Escape cierra el calendario y nada más: en captura, antes de que lo lea el modal.
    useEffect(() => {
        if (!open) return undefined;
        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            setOpen(false);
            triggerRef.current?.focus();
        };
        document.addEventListener("keydown", handleEscapeKey, true);
        return () => document.removeEventListener("keydown", handleEscapeKey, true);
    }, [open]);

    useEffect(() => {
        const date = toDate(value);
        if (date) {
            setMonth(date);
        }
    }, [value]);

    const handleSelect = (d: Date) => {
        onChange(toYYYYMMDD(d));
        setOpen(false);
    };

    const isFormVariant = variant === "form";

    const handlePreviousMonth = () => {
        if (previousMonthBlocked) return;
        setMonth((prev) => {
            const newMonth = new Date(prev);
            newMonth.setMonth(newMonth.getMonth() - 1);
            return newMonth;
        });
    };

    const nextMonthBlocked = Boolean(
        maxDate &&
            (month.getFullYear() > maxDate.getFullYear() ||
                (month.getFullYear() === maxDate.getFullYear() &&
                    month.getMonth() >= maxDate.getMonth())),
    );
    const previousMonthBlocked = Boolean(
        minDate &&
            (month.getFullYear() < minDate.getFullYear() ||
                (month.getFullYear() === minDate.getFullYear() &&
                    month.getMonth() <= minDate.getMonth())),
    );
    const disabledDays = [
        minDate != null ? { before: minDate } : null,
        maxDate != null ? { after: maxDate } : null,
    ].filter((matcher) => matcher != null);

    const handleNextMonth = () => {
        if (nextMonthBlocked) return;
        setMonth((prev) => {
            const newMonth = new Date(prev);
            newMonth.setMonth(newMonth.getMonth() + 1);
            return newMonth;
        });
    };

    const monthLabel = month
        .toLocaleDateString("es-ES", { month: "long", year: "numeric" })
        .replace(/\bde\b/gi, "")
        .trim();

    return (
        <div ref={containerRef} className={cn("relative", isFormVariant ? "w-full" : "inline-flex")}>
            <button
                ref={triggerRef}
                type="button"
                id={id}
                onClick={() => !disabled && setOpen(!open)}
                disabled={disabled}
                aria-label={triggerAriaLabel}
                aria-haspopup="dialog"
                aria-expanded={open}
                className={cn(
                    "inline-flex items-center gap-1.5 rounded-md text-sm font-medium transition-all duration-200",
                    "focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_hsl(var(--primary)/0.15)]",
                    "disabled:opacity-50 disabled:pointer-events-none",
                    isFormVariant
                        ? cn(
                              "h-9 w-full justify-start border border-border bg-surface-2 px-3",
                              value ? "text-foreground" : "text-muted-foreground",
                              platformFormControlClass(controlVariant),
                          )
                        : cn(
                              "h-9 border border-primary/30 bg-transparent px-3 text-muted-foreground",
                              "hover:border-primary/50 hover:bg-primary/10 hover:shadow-[0_0_16px_-4px_hsl(var(--primary)/0.25)]",
                          ),
                    className,
                )}
            >
                <Calendar className="h-3.5 w-3.5 shrink-0 text-primary/80" aria-hidden />
                <span className="truncate">{displayText}</span>
            </button>

            {open &&
                typeof document !== "undefined" &&
                createPortal(
                    <div
                        ref={popoverRef}
                        role="dialog"
                        aria-label="Seleccionar fecha"
                        className={cn(
                            "fixed z-[200] rounded-lg border border-border/80 bg-popover p-3 shadow-xl",
                            "backdrop-blur-md",
                        )}
                        style={{
                            top: coords.top,
                            left: coords.left,
                            minWidth: coords.width,
                            width: coords.width,
                        }}
                    >
                        <div className="mb-2 flex items-center justify-between gap-2 px-1">
                            <button
                                type="button"
                                onClick={handlePreviousMonth}
                                disabled={previousMonthBlocked}
                                aria-label="Mes anterior"
                                className="inline-flex size-11 items-center justify-center rounded-md border border-primary/30 bg-transparent text-primary opacity-80 transition-all hover:border-primary/50 hover:bg-primary/10 hover:opacity-100 disabled:pointer-events-none disabled:opacity-30 sm:size-9"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <span className="flex-1 select-none text-center text-sm font-medium capitalize text-foreground">
                                {monthLabel}
                            </span>
                            <button
                                type="button"
                                onClick={handleNextMonth}
                                disabled={nextMonthBlocked}
                                aria-label="Mes siguiente"
                                className="inline-flex size-11 items-center justify-center rounded-md border border-primary/30 bg-transparent text-primary opacity-80 transition-all hover:border-primary/50 hover:bg-primary/10 hover:opacity-100 disabled:pointer-events-none disabled:opacity-30 sm:size-9"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>

                        <DayPicker
                            mode="single"
                            required
                            selected={selectedDate}
                            onSelect={handleSelect}
                            month={month}
                            onMonthChange={setMonth}
                            disabled={disabledDays.length > 0 ? disabledDays : undefined}
                            startMonth={minDate}
                            endMonth={maxDate}
                            locale={es}
                            showOutsideDays={false}
                            classNames={{
                                root: "rdp w-full p-0",
                                months: "flex w-full flex-col",
                                month: "w-full",
                                caption: "hidden",
                                caption_label: "hidden",
                                nav: "hidden",
                                month_caption: "hidden",
                                month_grid: "w-full border-collapse",
                                weekdays: "flex w-full",
                                weekday:
                                    "flex min-h-touch min-w-0 flex-1 items-center justify-center text-[0.7rem] font-medium uppercase tracking-wide text-muted-foreground sm:h-9 sm:min-h-0 sm:w-9",
                                week: "mt-1 flex w-full",
                                day: "relative flex min-h-touch min-w-0 flex-1 items-center justify-center p-0 text-sm sm:h-9 sm:min-h-0 sm:w-9",
                                day_button: cn(
                                    "inline-flex min-h-touch w-full min-w-0 items-center justify-center rounded-md p-0 font-normal sm:h-9 sm:min-h-0 sm:w-9",
                                    "transition-colors hover:bg-primary/10 hover:text-primary",
                                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                                ),
                                outside: "text-muted-foreground opacity-40",
                                today: "font-semibold text-primary",
                                selected:
                                    "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary [&>button]:hover:text-primary-foreground",
                                disabled: "opacity-40 [&>button]:pointer-events-none",
                                hidden: "invisible",
                            }}
                        />
                    </div>,
                    document.body,
                )}
        </div>
    );
};

DatePickerButton.displayName = "DatePickerButton";
