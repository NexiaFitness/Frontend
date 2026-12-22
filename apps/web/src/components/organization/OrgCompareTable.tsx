/**
 * OrgCompareTable.tsx — Centros en la empresa, entrenadores en la empresa o en un centro.
 * Contexto: aquí se elige qué comparar y, con 2 a 4 elegidos, el comparador ocupa su sitio.
 * Notas de mantenimiento: lo que falta en todas las filas se dice arriba y no lleva columna.
 * Al entrar en un centro se quitan los filtros de empresa; el periodo se conserva.
 * @author Frontend Team
 * @since 2026-12-15
 */

import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
    ORG_COMPARE_MAX,
    clientChangeBreakdown,
    hasComplianceLine,
    type OrgCompare,
    type OrgCompareRow,
} from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { ResourceQueryState } from "@/components/ui/feedback";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import { NexiaDataTable, type NexiaDataTableColumn } from "@/components/ui/table";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgCompareSelection, type OrgCompareSelection } from "@/hooks/organization/useOrgCompareSelection";
import { OrgComparator } from "./OrgComparator";
import { OrgCompareComplianceSparkline } from "./OrgCompareComplianceSparkline";
import { OrgCompareFigure } from "./OrgCompareFigure";
import {
    ORG_COMPARE_ACTIVE,
    ORG_COMPARE_BREAKDOWN,
    compareActiveCell,
    compareEmpty,
    compareHasMovement,
    compareMetrics,
    compareNameHeader,
    compareNeedsBreakdown,
    compareNotes,
    compareRowName,
    compareTitle,
    type CompareMetricId,
} from "./orgCompareCopy";
import {
    ORG_COMPARE_ACTION,
    ORG_COMPARE_HEAD,
    ORG_COMPARE_NAME_LINK,
    ORG_COMPARE_PICK,
    ORG_COMPARE_PICK_BAR,
    ORG_COMPARE_PICK_INPUT,
} from "./orgComparePresentation";
import { orgCenterStatisticsPath, orgPortalPathForSection } from "./orgPortalPaths";
import { ORG_PORTAL_BLOCK_TITLE, ORG_PORTAL_META, ORG_PORTAL_SECTION } from "./organizationPortalPresentation";

const KEY_METRICS = new Set<CompareMetricId>(["compliance", "satisfaction"]);
const COMPANY_ONLY_PARAMS = ["centro", "entrenador", "centros", "entrenadores"];

export interface OrgCompareTableProps {
    row?: OrgCompare;
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
    scopeNote?: string;
    /** Centro de la ruta. Sin él, la lista de clientes es la de la empresa. */
    gymId?: number;
    /** Tabla que va justo encima en la página, para no repetir sus avisos. */
    above?: OrgCompare;
    /** Línea propia de esta tabla, encima de las filas. */
    notice?: ReactNode;
}

export function OrgCompareTable({ row, status, error, onRetry, ...rest }: OrgCompareTableProps) {
    if (status === "error") return <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />;
    if (status !== "ready" || row == null) return <NexiaSkeletonCard className="min-h-[8.5rem]" />;
    return <CompareSection table={row} {...rest} />;
}

function CompareSection({
    table,
    scopeNote,
    gymId,
    above,
    notice,
}: Pick<OrgCompareTableProps, "scopeNote" | "gymId" | "above" | "notice"> & { table: OrgCompare }) {
    const selection = useOrgCompareSelection(table);
    if (selection.comparing) {
        return (
            <section className={ORG_PORTAL_SECTION} aria-label={compareTitle(table)}>
                <OrgComparator table={table} selection={selection} />
            </section>
        );
    }
    return (
        <section className={ORG_PORTAL_SECTION} aria-label={compareTitle(table)}>
            <div className={ORG_COMPARE_HEAD}>
                <h2 className={ORG_PORTAL_BLOCK_TITLE}>{compareTitle(table)}</h2>
                {selection.canStart && !selection.picking ? (
                    <Button
                        variant="outline-primary"
                        size="sm"
                        className={ORG_COMPARE_ACTION}
                        aria-label={`Comparar ${compareTitle(table).toLowerCase()}`}
                        onClick={selection.start}
                    >
                        Comparar
                    </Button>
                ) : null}
            </div>
            {[scopeNote, ...compareNotes(table, above)].map((note) =>
                note == null ? null : (
                    <p key={note} className={ORG_PORTAL_META}>
                        {note}
                    </p>
                ),
            )}
            {notice}
            {selection.picking ? <PickBar table={table} selection={selection} /> : null}
            {table.rows.length === 0 ? (
                <p className={ORG_PORTAL_META}>{compareEmpty(table)}</p>
            ) : (
                <CompareGrid table={table} gymId={gymId} selection={selection} />
            )}
        </section>
    );
}

function PickBar({ table, selection }: { table: OrgCompare; selection: OrgCompareSelection }) {
    const count = selection.draft.length;
    const what = table.subject === "trainers" ? "entrenadores" : "centros";
    const text = count === 0 ? `Elige de 2 a ${ORG_COMPARE_MAX} ${what}` : `${count} de ${ORG_COMPARE_MAX} elegidos`;
    return (
        <div className={ORG_COMPARE_PICK_BAR}>
            <p className="text-sm text-foreground" role="status">
                {text}
            </p>
            <div className="flex gap-2">
                <Button
                    variant="primary"
                    size="sm"
                    className={ORG_COMPARE_ACTION}
                    disabled={!selection.ready}
                    onClick={selection.confirm}
                >
                    Ver comparación
                </Button>
                <Button variant="ghost" size="sm" className={ORG_COMPARE_ACTION} onClick={selection.cancel}>
                    Cancelar
                </Button>
            </div>
        </div>
    );
}

interface GridProps {
    table: OrgCompare;
    gymId?: number;
    selection: OrgCompareSelection;
}

function CompareGrid({ table, gymId, selection }: GridProps) {
    const withChange = compareHasMovement(table);
    const columns: NexiaDataTableColumn<OrgCompareRow>[] = [
        {
            id: "name",
            header: compareNameHeader(table),
            priority: 1,
            cell: (row) =>
                selection.picking ? (
                    <PickCell row={row} selection={selection} />
                ) : (
                    <NameCell table={table} row={row} gymId={gymId} />
                ),
        },
        {
            id: "active",
            header: ORG_COMPARE_ACTIVE,
            priority: 2,
            listLabel: true,
            cell: (row) => <OrgCompareFigure figure={compareActiveCell(row, withChange)} />,
        },
        ...compareMetrics(table).map((metric): NexiaDataTableColumn<OrgCompareRow> => ({
            id: metric.id,
            header: metric.label,
            priority: KEY_METRICS.has(metric.id) ? 2 : 3,
            listLabel: true,
            cell: (row) => (
                <span className="flex flex-col items-end gap-1 md:items-start">
                    <OrgCompareFigure figure={metric.cell(row)} />
                    {metric.id === "compliance" && table.subject === "trainers" && hasComplianceLine(row) ? (
                        <OrgCompareComplianceSparkline row={row} />
                    ) : null}
                </span>
            ),
        })),
    ];
    if (compareNeedsBreakdown(table)) {
        columns.push({
            id: "breakdown",
            header: ORG_COMPARE_BREAKDOWN,
            priority: 3,
            cell: (row) => clientChangeBreakdown(row.client_change) ?? "—",
        });
    }
    return (
        <NexiaDataTable
            surface="plain"
            caption={compareTitle(table)}
            columns={columns}
            rows={table.rows}
            getRowKey={(row) => String(row.id ?? row.name)}
            getRowLabel={(row) => compareRowName(row)}
            status="ready"
        />
    );
}

function PickCell({ row, selection }: { row: OrgCompareRow; selection: OrgCompareSelection }) {
    const { id } = row;
    if (id == null) return <span className="font-medium text-muted-foreground">{compareRowName(row)}</span>;
    const checked = selection.draft.includes(id);
    return (
        <label className={ORG_COMPARE_PICK}>
            <input
                type="checkbox"
                className={ORG_COMPARE_PICK_INPUT}
                checked={checked}
                disabled={!checked && selection.draft.length >= ORG_COMPARE_MAX}
                onChange={() => selection.toggle(id)}
            />
            {compareRowName(row)}
        </label>
    );
}

function NameCell({ table, row, gymId }: { table: OrgCompare; row: OrgCompareRow; gymId?: number }) {
    const { search } = useLocation();
    if (row.id == null || row.archived) return <span className="font-medium text-foreground">{compareRowName(row)}</span>;
    const href =
        table.subject === "centers"
            ? centerHref(row.id, search)
            : `${orgPortalPathForSection("clients", gymId ?? null)}?entrenador=${row.id}`;
    return (
        <Link to={href} className={ORG_COMPARE_NAME_LINK}>
            {compareRowName(row)}
        </Link>
    );
}

function centerHref(gymId: number, search: string): string {
    const params = new URLSearchParams(search);
    COMPANY_ONLY_PARAMS.forEach((key) => params.delete(key));
    const query = params.toString();
    return query === "" ? orgCenterStatisticsPath(gymId) : `${orgCenterStatisticsPath(gymId)}?${query}`;
}
