/**
 * Transactional email service for The Juris Standard.
 *
 * Uses the Resend REST API (https://resend.com).
 * Environment variables (in .env.local):
 *   RESEND_API_KEY       — API key from https://resend.com/api-keys
 *   EMAIL_FROM           — Optional verified sender (defaults to "Juris Standard <recognition@jurisstandard.com>",
 *                          with automatic fallback to "Juris Standard <onboarding@resend.dev>" if domain is unverified)
 *   EMAIL_REPLY_TO       — Optional reply-to address
 *   NEXT_PUBLIC_SITE_URL — Optional public base URL (defaults to "https://jurisstandard.com")
 *
 * Email failures NEVER throw: a user submission or admin approval will always succeed
 * even if email delivery is unconfigured or fails.
 */

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://jurisstandard.com").replace(/\/+$/, "");
const DEFAULT_FROM = "Juris Standard <recognition@jurisstandard.com>";
const FALLBACK_FROM = "Juris Standard <onboarding@resend.dev>";
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/** Escape user-supplied values before interpolating into HTML. */
function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Remove trademark symbols for clean display in email copy. */
function clean(v: unknown): string {
  return String(v ?? "").replace(/[™®]/g, "").trim();
}

/** Strip CR/LF to prevent header injection in subject lines. */
function oneLine(v: string): string {
  return v.replace(/[\r\n]+/g, " ").trim();
}

export function applicationReference(id: string | number): string {
  return `JS-APP-${String(id).replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}

export function getPublicRecordUrl(division: string, recordId: string): string {
  const d = clean(division).toLowerCase();
  if (d.includes("law firm")) return `${SITE_URL}/juris-index/law-firms/${recordId}`;
  if (d.includes("corporate elite")) return `${SITE_URL}/juris-index/professionals/corporate-elite/${recordId}`;
  if (d.includes("litigation")) return `${SITE_URL}/juris-index/professionals/litigation-masters/${recordId}`;
  if (d.includes("women")) return `${SITE_URL}/juris-index/professionals/women-leaders/${recordId}`;
  if (d.includes("future")) return `${SITE_URL}/juris-index/professionals/future-leaders/${recordId}`;
  if (d.includes("innovation")) return `${SITE_URL}/juris-index/legal-innovation/${recordId}`;
  return `${SITE_URL}/my-juris/records`;
}

async function postResend(apiKey: string, from: string, opts: { to: string; subject: string; html: string; text: string }) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    return await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [opts.to],
        subject: oneLine(opts.subject),
        html: opts.html,
        text: opts.text,
        ...(process.env.EMAIL_REPLY_TO ? { reply_to: process.env.EMAIL_REPLY_TO } : {}),
      }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function sendEmail(opts: { to: string; subject: string; html: string; text: string }): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[email] RESEND_API_KEY is not set in environment variables — skipping email send.");
    return false;
  }

  const to = (opts.to || "").trim();
  if (!EMAIL_RE.test(to)) {
    console.warn("[email] Invalid recipient address — skipping email send:", to);
    return false;
  }

  const primaryFrom = process.env.EMAIL_FROM || DEFAULT_FROM;

  try {
    let res = await postResend(apiKey, primaryFrom, { ...opts, to });

    // If custom domain is not yet verified in Resend, automatically retry with Resend's onboarding sender
    if (!res.ok && res.status === 403 && primaryFrom !== FALLBACK_FROM) {
      const errBody = await res.text().catch(() => "");
      if (errBody.toLowerCase().includes("domain") || errBody.toLowerCase().includes("not verified")) {
        console.warn("[email] Primary sender domain not verified in Resend; retrying with onboarding@resend.dev");
        res = await postResend(apiKey, FALLBACK_FROM, { ...opts, to });
      } else {
        console.error("[email] Resend API error (403):", errBody);
        return false;
      }
    }

    if (!res.ok) {
      console.error("[email] Resend API error", res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email] Failed to send email:", err);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Shared Institutional Layout
// ---------------------------------------------------------------------------
function layout(opts: { preheader: string; eyebrow: string; title: string; body: string }): string {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark"><title>${esc(opts.title)}</title></head>
<body style="margin:0;padding:0;background:#050505;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#050505;">
<tr><td align="center" style="padding:40px 16px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#0c0b09;border:1px solid #2a2418;">
    <tr><td style="height:2px;background:linear-gradient(90deg,transparent,#CBAA69,transparent);background-color:#CBAA69;font-size:0;line-height:0;">&nbsp;</td></tr>
    <tr><td align="center" style="padding:36px 40px 8px;">
      <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:20px;letter-spacing:6px;color:#CBAA69;">JURIS STANDARD</p>
      <p style="margin:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:9px;letter-spacing:4px;color:#7a6c4f;text-transform:uppercase;">The Global Standard for Legal Excellence</p>
    </td></tr>
    <tr><td style="padding:28px 40px 0;">
      <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:3px;color:#CBAA69;text-transform:uppercase;">${esc(opts.eyebrow)}</p>
      <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:normal;color:#f5f1e6;line-height:1.3;">${esc(opts.title)}</h1>
      <div style="width:48px;height:1px;background:#CBAA69;margin:20px 0 0;"></div>
    </td></tr>
    <tr><td style="padding:24px 40px 8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.75;color:#c9c4b8;">
      ${opts.body}
    </td></tr>
    <tr><td style="padding:32px 40px 36px;border-top:1px solid #1f1b13;">
      <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.7;color:#6b665c;">
        This is an official automated communication from The Juris Standard.<br>
        &copy; ${new Date().getFullYear()} The Juris Standard &middot; <a href="${SITE_URL}" style="color:#9c8656;text-decoration:none;">${esc(SITE_URL.replace(/^https?:\/\//, ""))}</a>
      </p>
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}

function detailRows(rows: [string, string][]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;border:1px solid #2a2418;background:#0f0e0b;">
${rows
  .filter(([, v]) => v)
  .map(
    ([k, v], i) => `<tr>
  <td style="padding:12px 16px;${i ? "border-top:1px solid #1f1b13;" : ""}font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:2px;text-transform:uppercase;color:#8a7a57;width:42%;vertical-align:top;">${esc(k)}</td>
  <td style="padding:12px 16px;${i ? "border-top:1px solid #1f1b13;" : ""}font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#f0ece2;vertical-align:top;">${esc(v)}</td>
</tr>`
  )
  .join("")}
</table>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0 8px;"><tr>
<td style="border:1px solid #CBAA69;background:#14110a;">
<a href="${esc(href)}" style="display:inline-block;padding:13px 28px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#E6C989;text-decoration:none;">${esc(label)} &rarr;</a>
</td></tr></table>`;
}

// ---------------------------------------------------------------------------
// 1. Application Submission Receipt Email
// ---------------------------------------------------------------------------
export interface SubmissionEmailData {
  id: string | number;
  contact_email: string;
  contact_name?: string;
  firm_name?: string;
  firm_type?: string;
  applying_for_division?: string;
  practice_areas?: string[] | string;
  submitted_at?: string;
}

export async function sendSubmissionReceiptEmail(app: SubmissionEmailData): Promise<boolean> {
  const ref = applicationReference(app.id);
  const name = clean(app.contact_name) || "Applicant";
  const entity = clean(app.firm_name);
  const division = clean(app.applying_for_division) || "The Juris Standard Index";
  const areas = Array.isArray(app.practice_areas) ? app.practice_areas.join(", ") : clean(app.practice_areas);
  const date = new Date(app.submitted_at || Date.now()).toLocaleString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });

  const body = `
    <p style="margin:0 0 16px;">Dear ${esc(name)},</p>
    <p style="margin:0 0 16px;">Thank you for submitting your application to <strong style="color:#E6C989;">${esc(division)}</strong>. This email serves as your official confirmation and receipt that your editorial profile has been received by The Juris Standard.</p>
    ${detailRows([
      ["Application Reference", ref],
      ["Programme / Division", division],
      ["Applicant / Entity", entity],
      ["Submission Track", clean(app.firm_type)],
      ["Practice Areas", areas.length > 220 ? areas.slice(0, 220) + "…" : areas],
      ["Submitted On", date],
      ["Current Status", "Under Editorial Review"],
    ])}
    <p style="margin:0 0 10px;color:#f0ece2;font-family:Georgia,serif;font-size:16px;">What Happens Next</p>
    <p style="margin:0 0 8px;">&#8226;&nbsp; Our research and editorial committee will independently evaluate your submission against the Juris Standard methodology.</p>
    <p style="margin:0 0 8px;">&#8226;&nbsp; Should additional documentation or verification be required, our team will reach out to you directly via this email address.</p>
    <p style="margin:0 0 16px;">&#8226;&nbsp; Once the editorial review is complete and a decision is reached, you will receive an official notification by email.</p>
    <p style="margin:0;">You may monitor the real-time status of your submission at any time through your My Juris portal.</p>
    ${button(`${SITE_URL}/my-juris`, "View Application Status")}
    <p style="margin:24px 0 0;">Kind regards,<br><span style="color:#E6C989;">The Editorial Office</span><br>The Juris Standard</p>`;

  const text = [
    `Dear ${name},`,
    ``,
    `Thank you for submitting your application to ${division}. Your submission has been received and is now under editorial review.`,
    ``,
    `Application Reference: ${ref}`,
    `Programme / Division: ${division}`,
    entity ? `Applicant / Entity: ${entity}` : "",
    areas ? `Practice Areas: ${areas}` : "",
    `Submitted On: ${date}`,
    `Current Status: Under Editorial Review`,
    ``,
    `You will receive an email notification once the editorial review is complete.`,
    `Track your application status: ${SITE_URL}/my-juris`,
    ``,
    `The Editorial Office — The Juris Standard`,
  ]
    .filter((l) => l !== "")
    .join("\n");

  return sendEmail({
    to: app.contact_email,
    subject: `Application Received — ${division} (Ref: ${ref})`,
    html: layout({
      preheader: `Official receipt for your ${division} submission (Ref: ${ref}).`,
      eyebrow: "Submission Confirmed · Official Receipt",
      title: "Your Application Has Been Received",
      body,
    }),
    text,
  });
}

// ---------------------------------------------------------------------------
// 2. Approval / Congratulations Email
// ---------------------------------------------------------------------------
export interface ApprovalEmailData {
  application_id: string | number;
  contact_email: string;
  contact_name?: string;
  recognised_name: string;
  division: string;
  category: string;
  year: string | number;
  recognitionId: string;
  recordId?: string;
  recordUrl?: string;
}

export async function sendApprovalEmail(d: ApprovalEmailData): Promise<boolean> {
  const name = clean(d.contact_name) || "Applicant";
  const division = clean(d.division);
  const category = clean(d.category);
  const recognised = clean(d.recognised_name);
  const link = d.recordUrl || (d.recordId ? getPublicRecordUrl(d.division, d.recordId) : `${SITE_URL}/my-juris/records`);

  const body = `
    <p style="margin:0 0 16px;">Dear ${esc(name)},</p>
    <p style="margin:0 0 16px;">On behalf of the Editorial Board of The Juris Standard, we are delighted to congratulate you and confirm that <strong style="color:#E6C989;">${esc(recognised)}</strong> has been officially approved and recognised in <strong style="color:#E6C989;">${esc(division)}</strong> for the ${esc(d.year)} edition.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0;border:1px solid #CBAA69;background:#100e09;">
      <tr><td align="center" style="padding:28px 20px;">
        <p style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:4px;color:#CBAA69;text-transform:uppercase;">Official Recognition &middot; ${esc(d.year)}</p>
        <p style="margin:0 0 6px;font-family:Georgia,'Times New Roman',serif;font-size:22px;color:#f5f1e6;">${esc(recognised)}</p>
        <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1px;color:#b5a57f;">${esc(division)} &mdash; ${esc(category)}</p>
      </td></tr>
    </table>
    ${detailRows([
      ["Recognition ID", d.recognitionId],
      ["Application Reference", applicationReference(d.application_id)],
      ["Recognised Honouree", recognised],
      ["Division", division],
      ["Band / Category", category],
      ["Edition Year", String(d.year)],
    ])}
    <p style="margin:0 0 16px;">Your official record is now published and live on The Juris Standard Index. You may now access your profile to view and download your <strong>Official Certificate</strong> and your bespoke <strong>Social Share Card</strong> for LinkedIn and Instagram.</p>
    ${button(link, "View Official Recognition & Certificate")}
    <p style="margin:24px 0 0;">With our warmest congratulations,<br><span style="color:#E6C989;">The Editorial Board</span><br>The Juris Standard</p>`;

  const text = [
    `Dear ${name},`,
    ``,
    `Congratulations! We are pleased to inform you that ${recognised} has been officially approved and recognised in ${division} — ${category} (${d.year}).`,
    ``,
    `Recognition ID: ${d.recognitionId}`,
    `Application Reference: ${applicationReference(d.application_id)}`,
    `Division: ${division}`,
    `Category: ${category}`,
    `Edition Year: ${d.year}`,
    ``,
    `View your live recognition profile, download your Official Certificate, and access your Share Card:`,
    `${link}`,
    ``,
    `With our warmest congratulations,`,
    `The Editorial Board — The Juris Standard`,
  ].join("\n");

  return sendEmail({
    to: d.contact_email,
    subject: `Congratulations — ${recognised} Recognised in ${division} (${d.year})`,
    html: layout({
      preheader: `Congratulations! ${recognised} has been officially recognised in ${division} ${d.year}.`,
      eyebrow: "Official Recognition Confirmed",
      title: "Congratulations on Your Recognition",
      body,
    }),
    text,
  });
}
