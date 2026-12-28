/**
 * AthleteSessionLogSyncAlerts.tsx — Error de registro y cola rechazada en preview/log.
 * Extraído para no hacer crecer AthleteSessionPreviewPage.
 */

import { Alert } from "@/components/ui/feedback";
import { AthleteRunSyncAlerts } from "@/components/athlete/execution/AthleteRunSyncAlerts";

export function AthleteSessionLogSyncAlerts(props: {
    sessionLog: {
        saveError: string | null;
        activeBlock: unknown;
        registrationSyncBlocked: boolean;
        syncRejected: boolean;
        syncPendingCount?: number;
        canSendWithoutEffort: boolean;
        retrySync: () => Promise<void>;
        sendPendingWithoutEffort: () => Promise<void>;
        discardRejectedSync: () => Promise<void>;
        rejectedWorkLabels?: readonly string[];
    };
}) {
    const {
        saveError,
        activeBlock,
        registrationSyncBlocked,
        syncRejected,
        syncPendingCount = 0,
        canSendWithoutEffort,
        retrySync,
        sendPendingWithoutEffort,
        discardRejectedSync,
        rejectedWorkLabels,
    } = props.sessionLog;
    const sheetOpen = activeBlock != null;

    return (
        <>
            {saveError && !sheetOpen ? (
                <Alert variant="error" title="Registro" description={saveError} />
            ) : null}
            <AthleteRunSyncAlerts
                registrationWindowClosed={registrationSyncBlocked}
                syncRejected={syncRejected}
                pendingToSend={!syncRejected && syncPendingCount > 0}
                canSendWithoutEffort={canSendWithoutEffort}
                onRetry={() => void retrySync()}
                onSendWithoutEffort={() => void sendPendingWithoutEffort()}
                rejectedWorkLabels={rejectedWorkLabels}
                onDiscard={() => void discardRejectedSync()}
            />
        </>
    );
}
