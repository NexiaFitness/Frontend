/**
 * useCurrentTime.ts — El momento actual, al día mientras la pantalla está abierta.
 * Contexto: una cita se puede completar desde su hora; si la pantalla ya estaba abierta, el botón
 * se enciende sin recargar.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useEffect, useState } from "react";

const REFRESH_MS = 30_000;

export function useCurrentTime(): Date {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), REFRESH_MS);
        return () => clearInterval(timer);
    }, []);
    return now;
}
