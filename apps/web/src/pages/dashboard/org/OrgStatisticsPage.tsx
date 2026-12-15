/**
 * OrgStatisticsPage.tsx — Página de Estadísticas del portal.
 */

import { OrgStatisticsView } from "@/components/organization/OrgStatisticsView";
import { useOrgWindow } from "@/hooks/organization/useOrgWindow";

export default function OrgStatisticsPage() {
    const window = useOrgWindow();
    return (
        <OrgStatisticsView
            row={window.row}
            status={window.status}
            error={window.error}
            onRetry={window.retry}
            companyWide={window.companyWide}
        />
    );
}
