/**
 * NexiaDataTable.test.tsx — Tabla, lista, orden, vacío, error y carga.
 * Contexto: F1-UI0. Lista y tabla conviven en el DOM; el CSS de md decide cuál se ve.
 * Notas de mantenimiento: el nombre accesible de la fila lo aporta getRowLabel. La prioridad 3 lleva la clase xl.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { render } from "@/test-utils/render";
import { NexiaDataTable, type NexiaDataTableColumn } from "../NexiaDataTable";

interface ClientRow {
    id: string;
    name: string;
    status: string;
    plan: string;
}

const columns: NexiaDataTableColumn<ClientRow>[] = [
    { id: "cliente", header: "Cliente", priority: 1, sortable: true, cell: (row) => row.name },
    { id: "estado", header: "Estado", priority: 2, sortable: true, cell: (row) => row.status },
    { id: "plan", header: "Plan", priority: 3, cell: (row) => row.plan },
];

const rows: ClientRow[] = [{ id: "1", name: "Ana García", status: "Al día", plan: "Fuerza" }];

function renderTable(
    overrides: Partial<React.ComponentProps<typeof NexiaDataTable<ClientRow>>> = {},
) {
    return render(
        <NexiaDataTable
            caption="Clientes de la empresa"
            columns={columns}
            rows={rows}
            getRowKey={(row) => row.id}
            getRowLabel={(row) => `Ver a ${row.name}`}
            getRowHref={(row) => `/clientes/${row.id}`}
            {...overrides}
        />,
    );
}

describe("NexiaDataTable", () => {
    it("nombra la fila, ordena y oculta la columna de prioridad 3 hasta xl", async () => {
        const onSortChange = vi.fn();
        const user = userEvent.setup();
        const view = renderTable({ onSortChange });

        expect(screen.getByRole("table", { name: "Clientes de la empresa" })).toBeInTheDocument();
        expect(screen.getByRole("columnheader", { name: "Cliente" })).toHaveClass("whitespace-normal");
        expect(screen.getByRole("list", { name: "Clientes de la empresa" })).toBeInTheDocument();
        expect(screen.getAllByRole("link", { name: "Ver a Ana García" })).toHaveLength(2);
        expect(screen.getAllByRole("link", { name: "Ver a Ana García" })[0]).toHaveAttribute(
            "href",
            "/clientes/1",
        );

        const plan = screen.getByRole("columnheader", { name: "Plan" });
        expect(plan).toHaveAttribute("scope", "col");
        expect(plan).toHaveClass("hidden", "xl:table-cell");
        expect(screen.getByRole("columnheader", { name: "Estado" })).toHaveClass("hidden", "md:table-cell");

        await user.click(screen.getByRole("button", { name: "Ordenar por Cliente" }));
        expect(onSortChange).toHaveBeenCalledWith("cliente", "asc");

        view.rerender(
            <NexiaDataTable
                caption="Clientes de la empresa"
                columns={columns}
                rows={rows}
                getRowKey={(row) => row.id}
                getRowLabel={(row) => `Ver a ${row.name}`}
                getRowHref={(row) => `/clientes/${row.id}`}
                onSortChange={onSortChange}
                sort={{ columnId: "cliente", direction: "asc" }}
            />,
        );

        expect(screen.getByRole("columnheader", { name: "Cliente" })).toHaveAttribute(
            "aria-sort",
            "ascending",
        );
        expect(screen.getByRole("columnheader", { name: "Cliente" })).toHaveClass("text-xs");
        await user.click(screen.getByRole("button", { name: "Ordenar por Cliente" }));
        expect(onSortChange).toHaveBeenLastCalledWith("cliente", "desc");
    });

    it("activa la fila con un botón cuando no hay enlace", async () => {
        const onRowActivate = vi.fn();
        const user = userEvent.setup();

        renderTable({ getRowHref: undefined, onRowActivate });

        const actions = screen.getAllByRole("button", { name: "Ver a Ana García" });
        expect(actions).toHaveLength(2);
        await user.click(actions[0]);
        expect(onRowActivate).toHaveBeenCalledWith(rows[0]);
    });

    it("sustituye las filas por el vacío, el error o el esqueleto", () => {
        const { rerender } = renderTable({
            status: "empty",
            rows: [],
            empty: <p>Todavía no hay clientes.</p>,
        });

        expect(screen.getByText("Todavía no hay clientes.")).toBeInTheDocument();
        expect(screen.queryByRole("table")).not.toBeInTheDocument();

        rerender(
            <NexiaDataTable
                caption="Clientes de la empresa"
                columns={columns}
                rows={[]}
                getRowKey={(row) => row.id}
                getRowLabel={(row) => `Ver a ${row.name}`}
                status="error"
                error={<p>No se pudo cargar.</p>}
            />,
        );
        expect(screen.getByText("No se pudo cargar.")).toBeInTheDocument();

        rerender(
            <NexiaDataTable
                caption="Clientes de la empresa"
                columns={columns}
                rows={rows}
                getRowKey={(row) => row.id}
                getRowLabel={(row) => `Ver a ${row.name}`}
                status="loading"
                loadingRowCount={2}
            />,
        );
        expect(screen.queryByRole("link", { name: "Ver a Ana García" })).not.toBeInTheDocument();
        expect(document.querySelectorAll('[data-nexia-skeleton="row"]')).toHaveLength(2);
    });

    it("ofrece Ordenar por en móvil con las columnas ordenables", async () => {
        const onSortChange = vi.fn();
        const user = userEvent.setup();
        renderTable({ onSortChange });

        const select = screen.getByLabelText("Ordenar por");
        expect(select).toBeInTheDocument();
        await user.selectOptions(select, "estado");
        expect(onSortChange).toHaveBeenCalledWith("estado", "asc");
    });

    it("sin orden elegido no dice que ordena por la primera columna, y deja elegirla", async () => {
        const onSortChange = vi.fn();
        const user = userEvent.setup();
        renderTable({ onSortChange });

        const select = screen.getByLabelText("Ordenar por");
        expect(select).toHaveDisplayValue("Elige una columna");
        await user.selectOptions(select, columns[0].id);
        expect(onSortChange).toHaveBeenCalledWith(columns[0].id, "asc");
    });

    it("despliega columnas de prioridad 3 con Más datos fuera del enlace de la fila", async () => {
        const user = userEvent.setup();
        renderTable();

        expect(screen.getByText("Fuerza")).toBeInTheDocument();
        const toggles = screen.getAllByRole("button", { name: "Más datos" });
        expect(toggles.length).toBeGreaterThanOrEqual(1);
        toggles.forEach((toggle) => expect(toggle).toHaveAttribute("aria-expanded", "false"));

        await user.click(toggles[0]);
        expect(toggles[0]).toHaveAttribute("aria-expanded", "true");
        expect(screen.getAllByText("Plan").length).toBeGreaterThanOrEqual(1);
        expect(screen.getAllByText("Fuerza").length).toBeGreaterThanOrEqual(2);

        const rowLinks = screen.getAllByRole("link", { name: "Ver a Ana García" });
        rowLinks.forEach((link) => {
            expect(link.querySelector('button[aria-label="Más datos"]')).toBeNull();
        });
    });

    it("plain no añade el cristal: la tarjeta la pone quien envuelve la tabla", () => {
        const view = renderTable({ surface: "plain" });
        const plainList = screen.getByRole("list", { name: "Clientes de la empresa" });
        expect(plainList.className).not.toContain("backdrop-blur");
        expect(plainList.className).toContain("-mx-4");

        view.rerender(
            <NexiaDataTable
                caption="Clientes de la empresa"
                columns={columns}
                rows={rows}
                getRowKey={(row) => row.id}
                getRowLabel={(row) => `Ver a ${row.name}`}
                getRowHref={(row) => `/clientes/${row.id}`}
            />,
        );
        const cardList = screen.getByRole("list", { name: "Clientes de la empresa" });
        expect(cardList.className).toContain("backdrop-blur");
        expect(cardList.className).not.toContain("-mx-4");
    });

    it("en la lista apila las columnas de prioridad 1 y nombra las secundarias", () => {
        const siteColumns: NexiaDataTableColumn<{
            id: string;
            name: string;
            clients: string;
        }>[] = [
            { id: "name", header: "Centro", priority: 1, cell: (row) => row.name },
            { id: "clients", header: "Clientes", priority: 1, cell: (row) => row.clients },
        ];
        render(
            <NexiaDataTable
                caption="Centros de la empresa"
                columns={siteColumns}
                rows={[{ id: "1", name: "QA Centro Portal", clients: "2" }]}
                getRowKey={(row) => row.id}
                getRowLabel={(row) => row.name}
            />,
        );
        const list = screen.getByRole("list", { name: "Centros de la empresa" });
        expect(list).toHaveTextContent("QA Centro Portal");
        expect(list).toHaveTextContent("Clientes: 2");
        expect(list.querySelector("span")).toHaveClass("block");
    });

    it("en la lista nombra las columnas de prioridad 2", () => {
        renderTable();
        const list = screen.getByRole("list", { name: "Clientes de la empresa" });
        expect(list).toHaveTextContent("Estado: Al día");
    });

    it("en la lista une nombre y apellidos en una sola línea", () => {
        const nameColumns: NexiaDataTableColumn<{
            id: string;
            nombre: string;
            apellidos: string;
        }>[] = [
            { id: "nombre", header: "Nombre", priority: 1, cell: (row) => row.nombre },
            {
                id: "apellidos",
                header: "Apellidos",
                priority: 1,
                listJoinWithPrevious: true,
                cell: (row) => row.apellidos,
            },
        ];
        render(
            <NexiaDataTable
                caption="Personas"
                columns={nameColumns}
                rows={[{ id: "1", nombre: "Ana", apellidos: "García" }]}
                getRowKey={(row) => row.id}
                getRowLabel={(row) => `${row.nombre} ${row.apellidos}`}
            />,
        );
        const list = screen.getByRole("list", { name: "Personas" });
        expect(list).toHaveTextContent("Ana García");
        expect(list).not.toHaveTextContent("Apellidos:");
    });
});
