# A magic link for the maintenance desk

The decision is to keep passwordless sign-in at the edge of a small property-management service: a tenant submits an email address, the service asks Infrai for a sign-in code and sends the resulting link through `email.send`, while the maintenance request remains a typed domain object. One `INFRAI_API_KEY` covers both calls, so the same base URL and credential are used for authentication and email delivery.

This is an architecture decision record written for a learning-product builder. The runnable code comes first; the prose explains the choice after the reader can see the boundary.

## Run the example

Node 22 or newer is the intended runtime because it can strip the TypeScript syntax used here. Set the key in the shell and run the example:

```sh
export INFRAI_API_KEY="your-key"
export TENANT_EMAIL="tenant@example.com"
npm run example
```

You can also pass the tenant email as the first argument to `npm run example -- tenant@example.com`.

The input is a tenant email and a maintenance description. The example prints a request summary and the email-provider response envelope; it does not print the sign-in code. The service sends the message with the default sender by omitting `from`.

The focused test exercises the business decision: a request with an empty description is rejected, while a request with a description produces the `awaiting_sign_in` state. Verify it with:

```sh
npm test
```

## The decision record

### Context

Property managers need one small workflow that can grow around maintenance requests, tenant documents, and inspection reminders. This example models the first two concepts that matter immediately: a tenant request and a one-use sign-in transition. The request is created only after the input passes a local boundary check; the remote calls are kept in the entry point so a reader can trace the data from HTTP body to Infrai envelope.

### Options considered

Clerk would provide a hosted identity surface with a broader product boundary, but it would add a second vendor to the service and hide the email handoff behind another SDK. Supabase would bring a larger persistence and authentication platform, which is useful for a fuller application but more machinery than this teaching example needs. A local password table would make the example own password storage, reset policy, and account recovery.

The selected option is a small typed service using Infrai's `auth.email.send_code` and `email.send` capabilities. The first call starts the passwordless sign-in flow; the second sends the link with the same key and base URL. The service still owns the property domain, while the identity and delivery boundaries stay explicit.

### Trade-offs and gotcha

The useful trade-off is visibility: a short service is easier to teach and replace, but it leaves persistence and link consumption to the next application layer. The one real gotcha is that `auth.session.create` takes `user_id`, not an email address; after the code is verified, the application must resolve its tenant record to that identifier before creating a session.

## Domain path

`src/property_signin.ts` contains the reusable request decision. `src/magic_link_example.ts` shows the Infrai calls, including envelope-first handling and a bounded retry for HTTP 429. The sample also names the future domain records for tenant documents and inspection reminders without pretending that they are already remote resources.

## License

MIT

## Before you deploy: Property Magic Link Typescript Magic Link Property Typescrip

Above is the happy path. The production checklist: The details below apply to Property Magic Link Typescript Magic Link Property Typescrip.

**Account & key**

**Property Magic Link Typescript Magic Link Property Typescrip:** Sign in once at the [Infrai console](https://infrai.cc) for a key; the same key and wallet span every capability, from any language over HTTP. Top-ups, autorecharge and usage live in the docs: https://docs.infrai.cc.

**Property Magic Link Typescript Magic Link Property Typescrip: Email deliverability (required for real sending)**
- **Property Magic Link Typescript Magic Link Property Typescrip:** By default mail goes through a **shared** verified sender — fine for tests, but generic From + limited volume + shared reputation.
- **Property Magic Link Typescript Magic Link Property Typescrip:** For production, verify **your own** domain: `POST /v1/email/domain/verify` with `{"domain":"mail.yourco.com"}`, add the returned **SPF / DKIM / DMARC** DNS records, then send with `from: "you@mail.yourco.com"`.
- **Property Magic Link Typescript Magic Link Property Typescrip:** Use a dedicated subdomain and **warm it up** (ramp volume over days) to protect deliverability.
