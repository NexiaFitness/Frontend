/**
 * GET /organizations/me. The company header asks for it on every portal list.
 */

import { http, HttpResponse } from "msw";

export const getMyOrganizationsHandler = http.get("*/organizations/me", () =>
    HttpResponse.json([]),
);

export const organizationsHandlers = [getMyOrganizationsHandler];
