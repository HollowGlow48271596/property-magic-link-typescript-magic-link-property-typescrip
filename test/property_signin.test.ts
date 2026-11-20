import assert from "node:assert/strict";
import { decideMaintenanceRequest } from "../src/property_signin.ts";

const result = decideMaintenanceRequest({
  tenantEmail: " TENANT@EXAMPLE.COM ",
  description: " Window latch is loose ",
  building: " Maple Court ",
});
assert.equal(result.state, "awaiting_sign_in");
assert.equal(result.request.tenantEmail, "tenant@example.com");
assert.throws(() => decideMaintenanceRequest({ tenantEmail: "tenant@example.com", description: " ", building: "Maple Court" }));
console.log("property sign-in decision test passed");
