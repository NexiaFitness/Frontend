/**
 * recordWrite.tsx — Acción de escritura de la ficha.
 *
 * Contexto: ClientViewScope marca la ficha como solo lectura (cliente de baja
 * o vista supervisada del admin). El botón no se pinta: no se ofrece una
 * acción que el servidor rechazaría.
 *
 * @author Frontend Team
 * @since v6.3.2
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { useClientViewScope } from "./clientViewScope";

export function RecordWriteButton(props: React.ComponentProps<typeof Button>) {
    const { readOnly } = useClientViewScope();
    if (readOnly) return null;
    return <Button {...props} />;
}
