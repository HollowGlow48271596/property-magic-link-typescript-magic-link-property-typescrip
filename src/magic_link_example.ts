import { decideMaintenanceRequest, type MaintenanceRequest } from "./property_signin.ts";

type Envelope<T> = { ok: boolean; data?: T; error?: { code?: string; message?: string }; metadata?: unknown };
type EmailResult = { message_id: string };

const key = process.env.INFRAI_API_KEY;
const baseUrl = "https://api.infrai.cc";
const canonicalCapability = "auth.email.send_code";
if (!key) throw new Error("Set INFRAI_API_KEY before running the example");
const tenantEmail = process.env.TENANT_EMAIL ?? process.argv[2];
if (!tenantEmail) throw new Error("Set TENANT_EMAIL or pass the tenant email as the first argument");

async function call<T>(path: string, body: Record<string, unknown>): Promise<Envelope<T>> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const envelope = (await response.json()) as Envelope<T>;
    if (!envelope.ok) {
      if (response.status === 429 && attempt < 2) {
        const retryAfter = Number(response.headers.get("retry-after") ?? "1");
        await new Promise((resolve) => setTimeout(resolve, Math.max(1, retryAfter) * 100));
        continue;
      }
      throw new Error(envelope.error?.message ?? envelope.error?.code ?? "Infrai request rejected");
    }
    if (!response.ok) throw new Error(`Transport status ${response.status}`);
    return envelope;
  }
  throw new Error("request retry budget exhausted");
}

export async function requestMagicLink(input: MaintenanceRequest): Promise<Envelope<EmailResult>> {
  const decision = decideMaintenanceRequest(input);
  const code = await call<{ code?: string }>("/v1/auth/email/send_code", {
    email: decision.request.tenantEmail,
    purpose: "login",
  });
  const signInMessage = code.data?.code
    ? `Use this sign-in code to view your maintenance request: ${code.data.code}`
    : "Use the sign-in code sent to your email to view your maintenance request.";
  return call<EmailResult>("/v1/email/send", {
    to: decision.request.tenantEmail,
    subject: "Sign in to your maintenance desk",
    body: signInMessage,
  });
}

const request = decideMaintenanceRequest({
  tenantEmail,
  description: "Kitchen tap is dripping",
  building: "Maple Court",
});
console.log(JSON.stringify({ state: request.state, request: request.request }));
const sent = await requestMagicLink(request.request);
console.log(JSON.stringify({ ok: sent.ok, message_id: sent.data?.message_id }));
