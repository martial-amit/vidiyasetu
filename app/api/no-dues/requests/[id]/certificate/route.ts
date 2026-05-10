import { NextResponse } from "next/server";
import { getClearanceRequest, DEPARTMENT_LABEL, REASON_LABEL } from "@/lib/no-dues-store";
import { getCurrentOrganisation, getCurrentCampus } from "@/lib/org/server";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const request = getClearanceRequest(id);
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (request.status !== "CLEARED" || !request.certificateNo) {
    return NextResponse.json({ error: "Request not yet cleared" }, { status: 400 });
  }

  const org = await getCurrentOrganisation();
  const campus = await getCurrentCampus();

  // Generate a printable HTML certificate. Browsers can save it as PDF.
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>No-Due Certificate · ${request.certificateNo}</title>
<style>
  @page { size: A4; margin: 24mm; }
  * { box-sizing: border-box; }
  body { font-family: ui-sans-serif, system-ui, "Inter", sans-serif; color: #0f172a; padding: 32px; max-width: 760px; margin: 0 auto; }
  .header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 16px; border-bottom: 2px solid ${org.primaryColor}; }
  .org { font-size: 22px; font-weight: 700; }
  .campus { font-size: 12px; color: #64748b; }
  .cert-no { font-family: ui-monospace, "Menlo", monospace; font-size: 11px; padding: 4px 10px; border-radius: 999px; background: #f1f5f9; }
  h1 { text-align: center; font-size: 28px; margin: 32px 0 8px; letter-spacing: -0.02em; }
  .subhead { text-align: center; color: #64748b; font-size: 13px; }
  .body { margin-top: 28px; line-height: 1.7; font-size: 14px; }
  .table { margin-top: 20px; border-collapse: collapse; width: 100%; font-size: 13px; }
  .table th, .table td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #e2e8f0; }
  .table th { background: #f8fafc; font-weight: 600; color: #475569; font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em; }
  .check { color: #059669; font-weight: 700; }
  .footer { margin-top: 56px; display: flex; justify-content: space-between; align-items: flex-end; }
  .sig { font-size: 12px; color: #475569; }
  .sig .line { width: 200px; height: 1px; background: #94a3b8; margin-bottom: 6px; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; background: #ecfdf5; color: #047857; font-weight: 600; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; }
</style>
</head>
<body>
  <div class="header">
    <div>
      <div class="org">${escapeHtml(org.name)}</div>
      <div class="campus">${escapeHtml(campus.name)} · ${escapeHtml(campus.city)}</div>
    </div>
    <span class="cert-no">${escapeHtml(request.certificateNo)}</span>
  </div>

  <h1>No-Due Certificate</h1>
  <p class="subhead">Issued on ${new Date(request.updatedAt).toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
  })}</p>

  <div class="body">
    <p>This is to certify that <strong>${escapeHtml(request.studentName)}</strong>, student of <strong>${escapeHtml(request.className)}</strong>, has cleared all outstanding dues across the following departments of ${escapeHtml(org.name)}.</p>
    <p>Issued for: <strong>${escapeHtml(REASON_LABEL[request.reason])}</strong>${request.reasonNote ? ` — ${escapeHtml(request.reasonNote)}` : ""}.</p>

    <table class="table">
      <thead>
        <tr><th>Department</th><th>Status</th><th>Cleared by</th><th>Date</th></tr>
      </thead>
      <tbody>
        ${request.departments
          .map(
            (d) => `
          <tr>
            <td>${escapeHtml(DEPARTMENT_LABEL[d.department])}</td>
            <td><span class="check">✓ Cleared</span></td>
            <td>${escapeHtml(d.clearedBy ?? "—")}</td>
            <td>${d.clearedAt ? new Date(d.clearedAt).toLocaleDateString("en-IN") : "—"}</td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>

    <p style="margin-top: 24px;">No dues remain outstanding against the student's name on the date of issue. <span class="badge">Verified</span></p>
  </div>

  <div class="footer">
    <div class="sig">
      <div class="line"></div>
      Registrar / Authorised signatory
    </div>
    <div class="sig" style="text-align: right;">
      <div class="line" style="margin-left: auto;"></div>
      Office Seal
    </div>
  </div>
</body>
</html>`;
  return new NextResponse(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="no-due-${request.certificateNo.replace(/\//g, "-")}.html"`,
    },
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
