/**
 * OrgHomePage.tsx — Página de inicio del portal de empresa.
 * Contexto: F1-P5b. La página no decide cifras: se las pasa la lectura.
 * @author Frontend Team
 * @since 2026-12-02
 */

import { OrgHomeView } from "@/components/organization/OrgHomeView";
import { useOrgHome } from "@/hooks/organization/useOrgHome";

export default function OrgHomePage() {
    const home = useOrgHome();
    return (
        <OrgHomeView
            orgName={home.orgName}
            metrics={home.metrics}
            status={home.status}
            error={home.error}
            onRetry={home.onRetry}
        />
    );
}
