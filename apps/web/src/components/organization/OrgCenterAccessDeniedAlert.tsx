/**
 * OrgCenterAccessDeniedAlert.tsx — Aviso tras redirigir desde un centro no visible.
 */

import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Alert } from "@/components/ui/feedback";
import { ORG_CENTER_ACCESS_DENIED } from "./organizationPortalPresentation";

export const OrgCenterAccessDeniedAlert: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [visible, setVisible] = useState(
        (location.state as { centerAccessDenied?: boolean } | null)?.centerAccessDenied === true,
    );

    useEffect(() => {
        if (!visible) return;
        navigate(location.pathname + location.search, { replace: true, state: {} });
    }, [visible, navigate, location.pathname, location.search]);

    if (!visible) return null;

    return (
        <Alert
            variant="warning"
            title={ORG_CENTER_ACCESS_DENIED}
            onDismiss={() => setVisible(false)}
        />
    );
};