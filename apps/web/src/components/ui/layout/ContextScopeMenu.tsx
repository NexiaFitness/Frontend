/**
 * ContextScopeMenu.tsx — Desplegable compacto para selector de ámbito (empresa / centro).
 */

import React, { useEffect, useId, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Alert } from "@/components/ui/feedback";

export interface ContextScopeMenuItem {
    id: string;
    label: string;
    current?: boolean;
    onSelect: () => void;
}

export interface ContextScopeMenuProps {
    compact: boolean;
    icon: LucideIcon;
    label: string;
    menuAriaLabel: string;
    items: readonly ContextScopeMenuItem[];
    footer?: React.ReactNode;
    disabled?: boolean;
    error?: string | null;
    onPinnedChange?: (pinned: boolean) => void;
}

export const ContextScopeMenu: React.FC<ContextScopeMenuProps> = ({
    compact,
    icon: Icon,
    label,
    menuAriaLabel,
    items,
    footer,
    disabled = false,
    error,
    onPinnedChange,
}) => {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const menuId = useId();
    const showLabel = !compact || open;

    const setMenu = (next: boolean) => {
        setOpen(next);
        onPinnedChange?.(next);
    };

    useEffect(() => {
        if (!open) return undefined;
        const close = () => {
            setOpen(false);
            onPinnedChange?.(false);
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") close();
        };
        const onPointer = (event: MouseEvent) => {
            if (rootRef.current != null && !rootRef.current.contains(event.target as Node)) {
                close();
            }
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("mousedown", onPointer);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("mousedown", onPointer);
        };
    }, [open, onPinnedChange]);

    return (
        <div ref={rootRef} className="min-w-0">
            <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={menuId}
                aria-label={label}
                disabled={disabled}
                onClick={() => setMenu(!open)}
                className={cn(
                    "flex items-center rounded-md text-sm text-foreground transition-colors duration-150 hover:bg-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    showLabel ? "w-full gap-2 px-3 py-2.5 text-left" : "mx-auto h-10 w-10 justify-center",
                )}
            >
                {showLabel ? (
                    <span className="min-w-0 flex-1 truncate">{label}</span>
                ) : (
                    <Icon className="h-5 w-5 shrink-0" aria-hidden />
                )}
                {showLabel ? <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden /> : null}
            </button>
            {open ? (
                <div id={menuId} role="menu" aria-label={menuAriaLabel} className="mt-1 flex flex-col gap-1">
                    {error != null ? <Alert variant="error" title={error} /> : null}
                    {items.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            role="menuitem"
                            aria-current={item.current ? "true" : undefined}
                            disabled={disabled}
                            onClick={() => {
                                item.onSelect();
                                setMenu(false);
                            }}
                            className={cn(
                                "w-full truncate rounded-md px-3 py-2 text-left text-sm transition-colors duration-150",
                                item.current
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                        >
                            {item.label}
                        </button>
                    ))}
                    {footer}
                </div>
            ) : null}
        </div>
    );
};