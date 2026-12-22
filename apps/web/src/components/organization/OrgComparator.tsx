/**
 * OrgComparator.tsx — De 2 a 4 centros o entrenadores, uno al lado del otro.
 * Contexto: ocupa el sitio de la tabla. En escritorio y tablet, una columna por elegido; en
 * móvil se agrupa por dato, porque cuatro columnas no se leen a 375 px (design/platform/07 §4.5).
 * Notas de mantenimiento: orden alfabético, sin podio. El color solo marca los límites fijos.
 * @author Frontend Team
 * @since 2026-12-22
 */

import { X } from "lucide-react";
import {
    ORG_COMPARE_MAX,
    clientChangeBreakdown,
    complianceRatioPercent,
    hasComplianceLine,
    type OrgCompare,
    type OrgCompareRow,
} from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaProgressBar } from "@/components/ui/progress";
import type { OrgCompareSelection } from "@/hooks/organization/useOrgCompareSelection";
import { OrgCompareComplianceSparkline } from "./OrgCompareComplianceSparkline";
import { OrgCompareFigure } from "./OrgCompareFigure";
import { compareMetrics, compareRowName, type CompareMetric } from "./orgCompareCopy";
import { ORG_EVOLUTION_WEEKS } from "./orgEvolutionCopy";
import {
    ORG_COMPARATOR_CELL,
    ORG_COMPARATOR_HEAD_CELL,
    ORG_COMPARATOR_LABEL_CELL,
    ORG_COMPARATOR_LIST,
    ORG_COMPARATOR_LIST_BAR,
    ORG_COMPARATOR_LIST_ROW,
    ORG_COMPARATOR_LIST_TITLE,
    ORG_COMPARATOR_PANEL,
    ORG_COMPARATOR_PEOPLE,
    ORG_COMPARATOR_PERSON,
    ORG_COMPARATOR_REMOVE,
    ORG_COMPARATOR_TABLE,
    ORG_COMPARATOR_TOOLBAR,
    ORG_COMPARE_ACTION,
} from "./orgComparePresentation";
import { ORG_PORTAL_BLOCK_TITLE, ORG_PORTAL_META, orgCountLabel } from "./organizationPortalPresentation";

function clientsLabel(row: OrgCompareRow): string {
    return orgCountLabel(row.active_clients ?? 0, "cliente", "clientes");
}

export function OrgComparator({ table, selection }: { table: OrgCompare; selection: OrgCompareSelection }) {
    const { rows } = selection;
    const chosen: OrgCompare = { ...table, rows };
    const metrics = compareMetrics(chosen);
    const weeks = rows.some(hasComplianceLine);
    const title = table.subject === "trainers" ? "Comparar entrenadores" : "Comparar centros";
    const canAdd = rows.length < ORG_COMPARE_MAX && rows.length < table.rows.length;
    return (
        <>
            <div className={ORG_COMPARATOR_TOOLBAR}>
                <h2 className={ORG_PORTAL_BLOCK_TITLE}>{`${title} (${rows.length})`}</h2>
                <div className="flex gap-2">
                    <Button variant="outline-primary" size="sm" className={ORG_COMPARE_ACTION} onClick={selection.start}>
                        {canAdd ? "Añadir o cambiar" : "Cambiar"}
                    </Button>
                    <Button variant="ghost" size="sm" className={ORG_COMPARE_ACTION} onClick={selection.close}>
                        Cerrar
                    </Button>
                </div>
            </div>
            <ComparatorColumns title={title} rows={rows} metrics={metrics} weeks={weeks} onRemove={selection.remove} />
            <ComparatorList rows={rows} metrics={metrics} weeks={weeks} onRemove={selection.remove} />
        </>
    );
}

interface ComparatorProps {
    rows: OrgCompareRow[];
    metrics: CompareMetric[];
    weeks: boolean;
    onRemove: (id: number) => void;
}

function RemoveButton({ row, onRemove }: { row: OrgCompareRow; onRemove: (id: number) => void }) {
    const { id } = row;
    if (id == null) return null;
    return (
        <Button
            variant="ghost"
            size="icon"
            className={ORG_COMPARATOR_REMOVE}
            aria-label={`Quitar ${compareRowName(row)} de la comparación`}
            onClick={() => onRemove(id)}
        >
            <X aria-hidden />
        </Button>
    );
}

function ComparatorColumns({ title, rows, metrics, weeks, onRemove }: ComparatorProps & { title: string }) {
    return (
        <div className={ORG_COMPARATOR_PANEL}>
            <table className={ORG_COMPARATOR_TABLE}>
                <caption className="sr-only">{title}</caption>
                <thead>
                    <tr>
                        <td className={ORG_COMPARATOR_LABEL_CELL} />
                        {rows.map((row) => (
                            <th key={row.id} scope="col" className={ORG_COMPARATOR_HEAD_CELL}>
                                <div className="flex items-start gap-2">
                                    <span className="min-w-0 break-words text-foreground">{compareRowName(row)}</span>
                                    <RemoveButton row={row} onRemove={onRemove} />
                                </div>
                                <ClientsLine row={row} />
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {metrics.map((metric) => (
                        <tr key={metric.id}>
                            <th scope="row" className={ORG_COMPARATOR_LABEL_CELL}>
                                {metric.label}
                            </th>
                            {rows.map((row) => (
                                <td key={row.id} className={ORG_COMPARATOR_CELL}>
                                    <OrgCompareFigure figure={metric.cell(row)} />
                                </td>
                            ))}
                        </tr>
                    ))}
                    {weeks ? (
                        <tr>
                            <th scope="row" className={ORG_COMPARATOR_LABEL_CELL}>
                                {ORG_EVOLUTION_WEEKS}
                            </th>
                            {rows.map((row) => (
                                <td key={row.id} className={ORG_COMPARATOR_CELL}>
                                    <WeeksCell row={row} />
                                </td>
                            ))}
                        </tr>
                    ) : null}
                </tbody>
            </table>
        </div>
    );
}

function ComparatorList({ rows, metrics, weeks, onRemove }: ComparatorProps) {
    return (
        <div className={ORG_COMPARATOR_LIST}>
            <ul className={ORG_COMPARATOR_PEOPLE}>
                {rows.map((row) => (
                    <li key={row.id} className={ORG_COMPARATOR_PERSON}>
                        <div className="min-w-0">
                            <p className="break-words text-sm font-medium text-foreground">{compareRowName(row)}</p>
                            <ClientsLine row={row} />
                        </div>
                        <RemoveButton row={row} onRemove={onRemove} />
                    </li>
                ))}
            </ul>
            {metrics.map((metric) => (
                <section key={metric.id} aria-label={metric.label}>
                    <h3 className={ORG_COMPARATOR_LIST_TITLE}>{metric.label}</h3>
                    <ul>
                        {rows.map((row) => (
                            <li key={row.id} className={ORG_COMPARATOR_LIST_ROW}>
                                <span className="min-w-0 break-words">{compareRowName(row)}</span>
                                <span className="text-right">
                                    <OrgCompareFigure figure={metric.cell(row)} />
                                </span>
                                <MetricBar metric={metric} row={row} />
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
            {weeks ? (
                <section aria-label={ORG_EVOLUTION_WEEKS}>
                    <h3 className={ORG_COMPARATOR_LIST_TITLE}>{ORG_EVOLUTION_WEEKS}</h3>
                    <ul>
                        {rows.map((row) => (
                            <li key={row.id} className={ORG_COMPARATOR_LIST_ROW}>
                                <span className="min-w-0 break-words">{compareRowName(row)}</span>
                                <WeeksCell row={row} />
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
        </div>
    );
}

function ClientsLine({ row }: { row: OrgCompareRow }) {
    const change = clientChangeBreakdown(row.client_change);
    return (
        <p className={`${ORG_PORTAL_META} font-normal`}>
            {[clientsLabel(row), change].filter((part) => part != null).join(" · ")}
        </p>
    );
}

function WeeksCell({ row }: { row: OrgCompareRow }) {
    return hasComplianceLine(row) ? (
        <OrgCompareComplianceSparkline row={row} />
    ) : (
        <span className={ORG_PORTAL_META}>Sin datos</span>
    );
}

/** Solo los porcentajes tienen barra: comparten escala de 0 a 100. */
function MetricBar({ metric, row }: { metric: CompareMetric; row: OrgCompareRow }) {
    if (metric.id !== "compliance" && metric.id !== "retention") return null;
    const percent =
        metric.id === "compliance"
            ? complianceRatioPercent(row.compliance_completed, row.compliance_due)
            : complianceRatioPercent(row.retention_retained, row.retention_base);
    if (percent == null) return null;
    const tone = metric.cell(row).tone;
    return (
        <NexiaProgressBar
            className={ORG_COMPARATOR_LIST_BAR}
            value={percent}
            tone={tone === "neutral" ? "primary" : tone}
            aria-hidden
        />
    );
}
