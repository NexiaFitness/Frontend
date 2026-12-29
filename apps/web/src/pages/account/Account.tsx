/**
 * Account.tsx — Mi cuenta: atleta V13, entrenador y admin en superficie premium.
 * Contexto: /dashboard/account. El rol decide la página; no hay formulario legacy.
 * Notas de mantenimiento: trainer y admin comparten PlatformPremiumAccountPage.
 * @author Frontend Team
 * @since 2026-12-29
 */

import React from "react";
import { useSelector } from "react-redux";
import { AthleteAccountPage } from "@/pages/dashboard/athlete/AthleteAccountPage";
import { PlatformPremiumAccountPage } from "@/pages/account/PlatformPremiumAccountPage";
import { USER_ROLES } from "@nexia/shared/utils/roles";
import { selectUser } from "@nexia/shared";

export const Account: React.FC = () => {
    const user = useSelector(selectUser);

    if (user?.role === USER_ROLES.ATHLETE) {
        return <AthleteAccountPage />;
    }

    return <PlatformPremiumAccountPage />;
};

export default Account;
