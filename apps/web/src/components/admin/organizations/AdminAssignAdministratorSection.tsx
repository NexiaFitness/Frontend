/**
 * AdminAssignAdministratorSection — recuperar empresa sin administrador (spec 18 C2 / D3).
 */

import React, { useState } from "react";
import { useAssignOrganizationAdministratorMutation } from "@nexia/shared/api/adminOrganizationsApi";
import type { AdminOrgMemberOut } from "@nexia/shared/types/adminOrganizations";
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    ADMIN_ORGS_COPY,
    ADMIN_ORGS_DETAIL_CARD,
    ADMIN_ORGS_DETAIL_CARD_TITLE,
} from "./adminOrganizationsPresentation";
import { roleLabel } from "@/components/organization/orgSupervisionCopy";

export interface AdminAssignAdministratorSectionProps {
    orgId: number;
    members: AdminOrgMemberOut[];
    onAssigned: () => void;
}

export function AdminAssignAdministratorSection({
    orgId,
    members,
    onAssigned,
}: AdminAssignAdministratorSectionProps) {
    const [userId, setUserId] = useState<number | "">("");
    const [assign, { isLoading, error, reset }] = useAssignOrganizationAdministratorMutation();
    const candidates = members.filter((member) => member.is_active);

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();
        if (userId === "") return;
        reset();
        try {
            await assign({ orgId, body: { user_id: userId } }).unwrap();
            onAssigned();
        } catch {
            // error surface below
        }
    };

    return (
        <section className={ADMIN_ORGS_DETAIL_CARD}>
            <NexiaGlassAccentRim />
            <h2 className={ADMIN_ORGS_DETAIL_CARD_TITLE}>{ADMIN_ORGS_COPY.assignAdminTitle}</h2>
            <p className="mb-4 text-sm text-muted-foreground">{ADMIN_ORGS_COPY.assignAdminBody}</p>
            {error ? (
                <Alert variant="error" className="mb-4">
                    {ADMIN_ORGS_COPY.assignAdminError}
                </Alert>
            ) : null}
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="flex min-w-0 flex-1 flex-col gap-1 text-sm">
                    <span className="text-muted-foreground">{ADMIN_ORGS_COPY.assignAdminLabel}</span>
                    <select
                        className="min-h-touch rounded-md border border-border/70 bg-background px-3 text-sm"
                        value={userId === "" ? "" : String(userId)}
                        onChange={(event) => {
                            const value = event.target.value;
                            setUserId(value === "" ? "" : Number(value));
                        }}
                        required
                    >
                        <option value="">{ADMIN_ORGS_COPY.assignAdminPlaceholder}</option>
                        {candidates.map((member) => (
                            <option key={member.user_id} value={member.user_id}>
                                {member.full_name ?? member.email ?? `Usuario ${member.user_id}`} (
                                {roleLabel(member.role)})
                            </option>
                        ))}
                    </select>
                </label>
                <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={isLoading || userId === "" || candidates.length === 0}
                    className="min-h-touch shrink-0"
                >
                    {ADMIN_ORGS_COPY.assignAdminAction}
                </Button>
            </form>
        </section>
    );
}