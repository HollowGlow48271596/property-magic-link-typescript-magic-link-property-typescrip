import { z } from "zod";

export const maintenanceRequestSchema = z.object({
  tenantEmail: z.string().email(),
  description: z.string().min(1),
  building: z.string().min(1),
});

export type MaintenanceRequest = {
  tenantEmail: string;
  description: string;
  building: string;
};

export type SignInDecision = {
  state: "awaiting_sign_in";
  request: MaintenanceRequest;
};

export function decideMaintenanceRequest(input: MaintenanceRequest): SignInDecision {
  const parsed = maintenanceRequestSchema.parse({
    tenantEmail: input.tenantEmail.trim().toLowerCase(),
    description: input.description.trim(),
    building: input.building.trim(),
  });
  const { tenantEmail, description, building } = parsed;
  return { state: "awaiting_sign_in", request: { tenantEmail, description, building } };
}
