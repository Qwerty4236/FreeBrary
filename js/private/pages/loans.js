import { getSession } from "../../services/sessionService.js";
import { getLoans } from "../../services/loanService.js";

import { initAdminLoans } from "./admin/adminLoans.js";
import { initMemberLoans } from "./user/memberLoans.js";

export function initLoans() {
    const session = getSession();

    if (!session) {
        window.location.replace("/login");
        return;
    }

    const loans = getLoans();

    if (session.role === "admin") {
        initAdminLoans(loans);
    } else {
        initMemberLoans(loans, session.id);
    }
}