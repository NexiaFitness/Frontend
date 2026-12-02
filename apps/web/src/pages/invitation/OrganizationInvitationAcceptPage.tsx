/**
 * OrganizationInvitationAcceptPage — /invitation/organizacion?token=...
 */

import React from "react";
import { useSearchParams } from "react-router-dom";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { OrganizationInvitationAcceptForm } from "@/components/invitation/OrganizationInvitationAcceptForm";

export const OrganizationInvitationAcceptPage: React.FC = () => {
    const [searchParams] = useSearchParams();
    return (
        <AuthLayout>
            <OrganizationInvitationAcceptForm token={searchParams.get("token")} />
        </AuthLayout>
    );
};

export default OrganizationInvitationAcceptPage;
