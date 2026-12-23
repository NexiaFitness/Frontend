/**
 * useAppointmentClient.ts — A quién se le da la cita: buscar entre los clientes que se llevan.
 * Contexto: Nueva cita. Se puede llegar con un cliente en el enlace, desde su ficha.
 * Notas de mantenimiento: busca el servidor, así que da igual cuántos clientes haya. El del enlace
 * se lee por su id y se comprueba que sigue siendo del entrenador; antes solo se encontraba si
 * estaba entre los 30 primeros.
 * @author Frontend Team
 * @since 9.2.0
 */

import { useEffect, useMemo, useState } from "react";
import { useGetClientQuery, useGetTrainerClientsQuery } from "../../api/clientsApi";
import type { SearchOption } from "../../utils/text/searchText";

const PAGE_SIZE = 50;
const SEARCH_DEBOUNCE_MS = 300;

export interface AppointmentClient {
    id: number;
    nombre: string;
    apellidos: string;
}

export interface AppointmentClientChoice {
    client: AppointmentClient | null;
    /** Todavía se está leyendo el cliente del enlace. */
    isLinkLoading: boolean;
    /** Por qué no sale el cliente del enlace. */
    linkNotice: string | null;
    options: SearchOption<number>[];
    onSearch: (query: string) => void;
    isSearching: boolean;
    /** Hay más de los que se enseñan. */
    hasMore: boolean;
    /** Hay algo escrito en la búsqueda. */
    isFiltered: boolean;
    error: unknown;
    choose: (clientId: number) => void;
}

const fullName = ({ nombre, apellidos }: AppointmentClient) => `${nombre} ${apellidos}`.trim();

/** Dos clientes con el mismo nombre se distinguen por su correo. */
function clientOptions(items: readonly (AppointmentClient & { mail?: string | null })[]): SearchOption<number>[] {
    const names = items.map(fullName);
    return items.map((item, index) => {
        const repeated = names.filter((name) => name === names[index]).length > 1;
        return { value: item.id, label: repeated && item.mail ? `${names[index]} · ${item.mail}` : names[index] };
    });
}

function useLinkedClient(trainerId: number, linkedId: number | null) {
    const byId = useGetClientQuery(linkedId ?? 0, { skip: linkedId == null });
    const name = byId.data ? fullName(byId.data) : "";
    const own = useGetTrainerClientsQuery(
        { trainerId, page: 1, per_page: PAGE_SIZE, filters: { search: name } },
        { skip: !trainerId || !name },
    );
    if (linkedId == null) return { client: null, isLoading: false, notice: null };

    const status = byId.error && "status" in byId.error ? byId.error.status : null;
    const notYours = status === 403 || status === 404 || (own.data && !own.data.items.some(({ id }) => id === linkedId));
    if (notYours) return { client: null, isLoading: false, notice: "No llevas a este cliente. Elige otro." };
    if (byId.isError || own.isError) {
        return { client: null, isLoading: false, notice: "No se ha podido leer el cliente. Elígelo de la lista." };
    }
    return { client: own.data && byId.data ? byId.data : null, isLoading: !own.data, notice: null };
}

export function useAppointmentClient(trainerId: number, linkedId: number | null): AppointmentClientChoice {
    const [query, setQuery] = useState("");
    const [asked, setAsked] = useState("");
    const [chosen, setChosen] = useState<AppointmentClient | null>(null);
    const linked = useLinkedClient(trainerId, linkedId);

    useEffect(() => {
        const timer = setTimeout(() => setAsked(query.trim()), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [query]);

    const list = useGetTrainerClientsQuery(
        { trainerId, page: 1, per_page: PAGE_SIZE, filters: { search: asked || undefined } },
        { skip: !trainerId },
    );
    const items = list.data?.items;
    const options = useMemo(() => clientOptions(items ?? []), [items]);

    return {
        client: chosen ?? linked.client,
        isLinkLoading: chosen == null && linked.isLoading,
        linkNotice: chosen == null ? linked.notice : null,
        options,
        onSearch: setQuery,
        isSearching: query.trim() !== asked || list.isFetching,
        hasMore: list.data?.has_more ?? false,
        isFiltered: asked !== "",
        error: list.isError ? list.error : null,
        choose: (clientId) => setChosen(items?.find(({ id }) => id === clientId) ?? null),
    };
}
