/**
 * useForgetUnlinkedClient.ts — Olvida lo leído de un cliente cuando su ficha se cierra tras desvincularlo.
 * Contexto: DeleteClientModal. Quien desvincula pierde el acceso; pedir la ficha otra vez daría 403.
 * Notas de mantenimiento: se hace al desmontar, cuando ya nadie en pantalla usa esos datos. Incluye la
 * agenda y el portal de la empresa, que quien también la dirige abre después.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useCallback, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { baseApi } from "@nexia/shared/api/baseApi";
import { AGENDA_TAGS } from "@nexia/shared/api/clientTrainerApi";

export function useForgetUnlinkedClient(): (clientId: number) => void {
    const dispatch = useDispatch();
    const unlinkedId = useRef<number | null>(null);

    useEffect(
        () => () => {
            const id = unlinkedId.current;
            if (id == null) return;
            queueMicrotask(() =>
                dispatch(baseApi.util.invalidateTags([{ type: "Client", id }, "Organization", ...AGENDA_TAGS])),
            );
        },
        [dispatch],
    );

    return useCallback((clientId: number) => {
        unlinkedId.current = clientId;
    }, []);
}
