/**
 * useCurrentTime.ts — El momento actual, al día mientras la pantalla está abierta.
 * Contexto: Hoy marca «Ahora» al cambiar de minuto; una cita se puede completar desde su hora.
 * Notas de mantenimiento: se alinea con el minuto del reloj. Con la pestaña oculta el navegador
 * frena los temporizadores: al volver se pone en hora. También resuelve el paso de medianoche.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useEffect, useState } from "react";

const MINUTE_MS = 60_000;

export function useCurrentTime(): Date {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        let timer = 0;
        const schedule = () => {
            window.clearTimeout(timer);
            timer = window.setTimeout(tick, MINUTE_MS - (Date.now() % MINUTE_MS));
        };
        const tick = () => {
            setNow(new Date());
            schedule();
        };
        const onVisible = () => {
            if (document.visibilityState === "visible") tick();
        };

        schedule();
        document.addEventListener("visibilitychange", onVisible);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", onVisible);
        };
    }, []);

    return now;
}
