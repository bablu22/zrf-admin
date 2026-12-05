import { TRegistration } from "@/types/registration";
import { getStatusMeta } from "@/constant/registrationStatus";
import html2pdf from "html2pdf.js";
import * as XLSX from "xlsx";

const FONT_LINK_ID = "zrf-pdf-noto-sans-bengali";

const formatDate = (value?: string) => {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateOnly = (value?: string) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-BD", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const escapeHtml = (value: unknown) => {
  const text = value === null || value === undefined ? "" : String(value);
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/\n/g, "<br/>");
};

const displayValue = (value: unknown, fallback = "—") => {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string" && value.trim() === "") return fallback;
  return String(value);
};

const getFileNameFromUrl = (url?: string) => {
  if (!url) return "";
  return decodeURIComponent(url.split("/").pop()?.split("?")[0] || url);
};

const getTeamMembersText = (registration: TRegistration) => {
  if (!registration.is_team_project) return "Individual Project";
  const members =
    registration.team_members
      ?.map((member) => `${member.name} (${member.contact})`)
      .join("; ") || "";
  return `Team — ${registration.team_member_count} member(s)${members ? `: ${members}` : ""}`;
};

const getDownloadableFiles = (registration: TRegistration) => {
  const files: { label: string; fileName: string; url: string }[] = [];

  if (registration.project_summary_pdf) {
    files.push({
      label: "Project Summary PDF",
      fileName: getFileNameFromUrl(registration.project_summary_pdf),
      url: registration.project_summary_pdf,
    });
  }

  if (registration.project_proposal) {
    files.push({
      label: "Project Proposal",
      fileName: getFileNameFromUrl(registration.project_proposal),
      url: registration.project_proposal,
    });
  }

  registration.photos_diagrams?.forEach((photo, index) => {
    files.push({
      label: `Photo / Diagram ${index + 1}`,
      fileName: getFileNameFromUrl(photo) || `image_${index + 1}`,
      url: photo,
    });
  });

  return files;
};

const getStatusLabel = (registration: TRegistration) =>
  registration.status === "pending"
    ? "PENDING REVIEW"
    : getStatusMeta(registration.status).label.toUpperCase();

const getStatusColor = (status: TRegistration["status"]) => getStatusMeta(status).hex;

const renderRow = (label: string, value: unknown) => `
  <tr>
    <td class="label">${escapeHtml(label)}</td>
    <td class="value">${escapeHtml(displayValue(value))}</td>
  </tr>
`;

const renderLongBlock = (label: string, value: unknown) => `
  <div class="long-block">
    <div class="long-label">${escapeHtml(label)}</div>
    <div class="long-value">${escapeHtml(displayValue(value))}</div>
  </div>
`;

const renderSection = (title: string, rowsHtml: string) => `
  <section class="section">
    <div class="section-title">${escapeHtml(title)}</div>
    <table class="info-table">
      <tbody>${rowsHtml}</tbody>
    </table>
  </section>
`;

const hasValue = (value: unknown) => {
  if (value === null || value === undefined) return false;
  if (typeof value === "boolean") return true;
  if (typeof value === "number") return true;
  if (typeof value === "string") return value.trim() !== "";
  return true;
};

const renderRowIf = (label: string, value: unknown) =>
  hasValue(value) ? renderRow(label, value) : "";

const renderLongBlockIf = (label: string, value: unknown) =>
  hasValue(value) ? renderLongBlock(label, value) : "";

const renderSectionIf = (title: string, rows: string[]) => {
  const content = rows.filter(Boolean).join("");
  if (!content) return "";
  return renderSection(title, content);
};

const buildRegistrationHtml = (registration: TRegistration) => {
  const statusColor = getStatusColor(registration.status);
  const statusLabel = getStatusLabel(registration);

  const teamMemberRows =
    registration.is_team_project && registration.team_members?.length
      ? registration.team_members.map((member, index) =>
          renderRowIf(
            `Member ${index + 1}`,
            member.name && member.contact
              ? `${member.name} — ${member.contact}`
              : member.name || member.contact,
          ),
        )
      : [];

  const projectDetailBlocks = [
    renderLongBlockIf("Project Abstract", registration.project_abstract),
    renderLongBlockIf("Objectives", registration.objectives),
    renderLongBlockIf("Innovation / Novelty", registration.innovation_novelty),
    renderLongBlockIf("Expected Impact", registration.expected_impact),
  ].filter(Boolean);

  const projectOverviewRows = [
    renderRowIf("Project Title", registration.project_title),
    renderRowIf("Scientific Field", registration.scientific_field),
    renderRowIf(
      "Project Type",
      registration.is_team_project ? "Team Project" : "Individual Project",
    ),
    registration.is_team_project
      ? renderRowIf("Team Member Count", registration.team_member_count)
      : "",
  ].filter(Boolean);

  return `
    <div class="pdf-document">
      <header class="header">
        <div class="header-top">
          <div class="logo">ZRF</div>
          <div class="header-text">
            <h1>Ziaur Rahman Foundation</h1>
            <p class="subtitle">SCIENCE FAIR 2026</p>
            <p class="tagline">Official Registration Record — Non-Profit Youth Science Initiative</p>
          </div>
        </div>
      </header>

      <div class="hero">
        <div class="hero-main">
          <h2>${escapeHtml(registration.full_name)}</h2>
          ${hasValue(registration.project_title) ? `<p class="project-title">${escapeHtml(registration.project_title)}</p>` : ""}
          <p class="meta">Registration ID: ${escapeHtml(registration._id)}</p>
        </div>
        <div class="badges">
          <span class="badge" style="background:${statusColor}">${escapeHtml(statusLabel)}</span>
        </div>
      </div>

      ${renderSectionIf("Participant Information", [
        renderRowIf("Full Name", registration.full_name),
        renderRowIf("Email", registration.email),
        renderRowIf("Mobile Number", registration.mobile_number),
        renderRowIf("Date of Birth", formatDateOnly(registration.date_of_birth)),
        renderRowIf("Gender", registration.gender),
        renderRowIf("Division", registration.division),
        renderRowIf("District", registration.district),
        renderRowIf(
          "Group Division (18+)",
          registration.groupDivision ? "Yes (18 years or above)" : "No",
        ),
        renderRowIf("Current Class / Year", registration.current_class_year),
      ])}

      ${renderSectionIf("Institution Information", [
        renderRowIf("Institution Name", registration.institution_name),
        renderRowIf("Institution Address", registration.institution_address),
        renderRowIf("Mentor Name", registration.mentor_name),
        renderRowIf("Mentor Contact", registration.mentor_contact),
      ])}

      ${renderSectionIf("Project Overview", projectOverviewRows)}

      ${
        projectDetailBlocks.length
          ? `<section class="section">
        <div class="section-title">Project Details</div>
        ${projectDetailBlocks.join("")}
      </section>`
          : ""
      }

      ${renderSectionIf("Team Members", teamMemberRows)}

      ${renderSectionIf("Declarations", [
        renderRow("Agreed to Rules", registration.agree_rules ? "Yes" : "No"),
        renderRow("Information is Correct", registration.info_correct ? "Yes" : "No"),
        renderRow("Project is Original", registration.project_original ? "Yes" : "No"),
      ])}

      ${renderSectionIf("Submission Details", [
        renderRowIf("Submitted At", formatDate(registration.createdAt)),
        renderRowIf("Last Updated", formatDate(registration.updatedAt)),
        renderRowIf("Registration Status", getStatusMeta(registration.status).label),
      ])}

      <footer class="footer">
        <strong>Ziaur Rahman Foundation</strong>
        <p>
          Inspiring young scientists across Bangladesh. This document is generated from the
          official ZRF Science Fair 2026 registration system.
        </p>
        <p>For inquiries: zrfziaurrahmanfoundation@gmail.com</p>
        <p class="copyright">© ${new Date().getFullYear()} Ziaur Rahman Foundation. All rights reserved.</p>
        <p class="generated">Generated: ${escapeHtml(formatDate(new Date().toISOString()))}</p>
      </footer>
    </div>
  `;
};

const PDF_STYLES = `
  @font-face {
    font-family: "Noto Sans Bengali";
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url("/fonts/NotoSansBengali-Regular.ttf") format("truetype");
  }

  @font-face {
    font-family: "Noto Sans Bengali";
    font-style: normal;
    font-weight: 700;
    font-display: swap;
    src: url("/fonts/NotoSansBengali-Bold.ttf") format("truetype");
  }

  .pdf-document {
    width: 794px;
    max-width: 794px;
    background: #ffffff;
    color: #1a1a1a;
    font-family: "Noto Sans Bengali", "Noto Sans", Arial, sans-serif;
    font-size: 13px;
    line-height: 1.55;
    box-sizing: border-box;
  }

  .pdf-document * {
    box-sizing: border-box;
  }

  .header {
    background: linear-gradient(135deg, #0d2a2a 0%, #1a4a3a 100%);
    color: #ffffff;
    padding: 28px 32px;
  }

  .header-top {
    display: flex;
    align-items: center;
    gap: 18px;
  }

  .logo {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: #fec909;
    color: #0d2a2a;
    font-weight: 700;
    font-size: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .header-text h1 {
    margin: 0 0 4px;
    font-size: 22px;
    font-weight: 700;
    color: #fec909;
  }

  .subtitle {
    margin: 0;
    font-size: 12px;
    letter-spacing: 1px;
    color: #c8e0d0;
  }

  .tagline {
    margin: 6px 0 0;
    font-size: 11px;
    color: #a8c4b4;
  }

  .hero {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding: 20px 32px 16px;
    border-bottom: 2px solid #2e8b57;
    page-break-inside: avoid;
  }

  .hero-main h2 {
    margin: 0 0 8px;
    font-size: 20px;
    font-weight: 700;
    color: #1a1a1a;
    word-break: break-word;
  }

  .project-title {
    margin: 0 0 8px;
    color: #5f6b7a;
    font-size: 13px;
    word-break: break-word;
  }

  .meta {
    margin: 0;
    font-size: 11px;
    color: #8a96a3;
    word-break: break-all;
  }

  .badges {
    display: flex;
    flex-direction: column;
    gap: 8px;
    flex-shrink: 0;
  }

  .badge {
    display: inline-block;
    color: #ffffff;
    font-size: 10px;
    font-weight: 700;
    padding: 6px 12px;
    border-radius: 6px;
    text-align: center;
    letter-spacing: 0.5px;
  }

  .badge.selected {
    background: #1565c0;
  }

  .section {
    padding: 0 32px 10px;
    page-break-inside: auto;
  }

  .section:last-of-type {
    padding-bottom: 14px;
  }

  .section-title {
    background: #2e8b57;
    color: #ffffff;
    font-size: 13px;
    font-weight: 700;
    padding: 8px 14px;
    border-radius: 6px 6px 0 0;
    margin-top: 6px;
  }

  .info-table {
    width: 100%;
    border-collapse: collapse;
    border: 1px solid #d8e3dc;
    border-top: none;
    table-layout: fixed;
  }

  .info-table td {
    border: 1px solid #e8efe9;
    padding: 8px 12px;
    vertical-align: top;
    word-break: break-word;
    overflow-wrap: anywhere;
  }

  .info-table .label {
    width: 34%;
    background: #f8faf9;
    color: #5f6b7a;
    font-weight: 700;
    font-size: 12px;
  }

  .info-table .value {
    width: 66%;
    color: #1a1a1a;
    font-size: 12px;
    white-space: pre-wrap;
  }

  .long-block {
    border: 1px solid #d8e3dc;
    border-top: none;
    padding: 10px 14px;
    page-break-inside: auto;
  }

  .long-block:last-child {
    margin-bottom: 0;
  }

  .long-label {
    font-size: 11px;
    font-weight: 700;
    color: #5f6b7a;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    margin-bottom: 6px;
  }

  .long-value {
    font-size: 12px;
    color: #1a1a1a;
    white-space: pre-wrap;
    word-break: break-word;
    overflow-wrap: anywhere;
  }

  .footer {
    margin: 6px 32px 20px;
    padding: 14px 16px;
    background: #fff8e1;
    border: 1px solid #fec909;
    border-radius: 8px;
    page-break-inside: avoid;
  }

  .footer strong {
    color: #f57f17;
    font-size: 13px;
  }

  .footer p {
    margin: 6px 0 0;
    font-size: 11px;
    color: #5f6b7a;
    line-height: 1.5;
  }

  .copyright,
  .generated {
    font-size: 10px !important;
    color: #9aa5b1 !important;
  }
`;

const ensureBengaliFont = async () => {
  if (!document.getElementById(FONT_LINK_ID)) {
    const style = document.createElement("style");
    style.id = FONT_LINK_ID;
    style.textContent = `
      @font-face {
        font-family: "Noto Sans Bengali";
        font-style: normal;
        font-weight: 400;
        font-display: swap;
        src: url("/fonts/NotoSansBengali-Regular.ttf") format("truetype");
      }
      @font-face {
        font-family: "Noto Sans Bengali";
        font-style: normal;
        font-weight: 700;
        font-display: swap;
        src: url("/fonts/NotoSansBengali-Bold.ttf") format("truetype");
      }
    `;
    document.head.appendChild(style);
  }

  await Promise.all([
    document.fonts.load('400 14px "Noto Sans Bengali"'),
    document.fonts.load('700 14px "Noto Sans Bengali"'),
  ]);
  await document.fonts.ready;
};

const waitForLayout = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

const getSingleExportRows = (registration: TRegistration) => {
  const rows: { Field: string; Value: string }[] = [
    { Field: "Registration ID", Value: registration._id || "—" },
    { Field: "Full Name", Value: registration.full_name },
    { Field: "Email", Value: registration.email },
    { Field: "Mobile Number", Value: registration.mobile_number },
    { Field: "Date of Birth", Value: formatDateOnly(registration.date_of_birth) },
    { Field: "Gender", Value: registration.gender },
    { Field: "Division", Value: registration.division },
    { Field: "District", Value: registration.district },
    {
      Field: "Group Division (18+)",
      Value: registration.groupDivision ? "Yes" : "No",
    },
    { Field: "Current Class/Year", Value: registration.current_class_year },
    { Field: "Institution Name", Value: registration.institution_name },
    { Field: "Institution Address", Value: registration.institution_address },
    { Field: "Mentor Name", Value: registration.mentor_name || "N/A" },
    { Field: "Mentor Contact", Value: registration.mentor_contact || "N/A" },
    { Field: "Project Title", Value: registration.project_title },
    { Field: "Scientific Field", Value: registration.scientific_field },
    { Field: "Project Abstract", Value: registration.project_abstract },
    { Field: "Objectives", Value: registration.objectives },
    { Field: "Innovation / Novelty", Value: registration.innovation_novelty },
    { Field: "Expected Impact", Value: registration.expected_impact },
    { Field: "Project Type", Value: registration.is_team_project ? "Team" : "Individual" },
    { Field: "Team Member Count", Value: String(registration.team_member_count || 0) },
    { Field: "Team Information", Value: getTeamMembersText(registration) },
    { Field: "Registration Status", Value: getStatusMeta(registration.status).label },
    { Field: "Agreed to Rules", Value: registration.agree_rules ? "Yes" : "No" },
    { Field: "Information Correct", Value: registration.info_correct ? "Yes" : "No" },
    { Field: "Project Original", Value: registration.project_original ? "Yes" : "No" },
    { Field: "Video Link", Value: registration.video_link || "N/A" },
    { Field: "Submitted At", Value: formatDate(registration.createdAt) },
    { Field: "Last Updated", Value: formatDate(registration.updatedAt) },
  ];

  getDownloadableFiles(registration).forEach((file) => {
    rows.push({
      Field: file.label,
      Value: `${file.fileName} | ${file.url}`,
    });
  });

  return rows;
};

const sanitizeFileName = (value: string, fallback = "registration") => {
  const cleaned = value
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);

  return cleaned || fallback;
};

const getRegistrationExportFileName = (
  registration: TRegistration,
  extension: "xlsx" | "pdf",
) => {
  const namePart = sanitizeFileName(registration.full_name || "");
  const idPart = sanitizeFileName(registration._id || "", "record");
  return `registration_${namePart}_${idPart}.${extension}`;
};

const downloadWorkbook = (
  rows: Record<string, string | number>[],
  sheetName: string,
  fileName: string,
) => {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, fileName);
};

export const exportSingleRegistrationToExcel = (
  registration: TRegistration,
  fileName?: string,
) => {
  const rows = getSingleExportRows(registration);
  downloadWorkbook(
    rows,
    "Registration",
    fileName || getRegistrationExportFileName(registration, "xlsx"),
  );
};

export const exportSingleRegistrationToPdf = async (
  registration: TRegistration,
  fileName?: string,
) => {
  let wrapper: HTMLDivElement | null = null;

  try {
    await ensureBengaliFont();

    wrapper = document.createElement("div");
    wrapper.setAttribute("data-zrf-pdf-export", "true");
    wrapper.style.cssText = [
      "position: fixed",
      "left: 0",
      "top: 0",
      "width: 794px",
      "max-width: 794px",
      "background: #ffffff",
      "z-index: 2147483646",
      "pointer-events: none",
      "overflow: visible",
      "opacity: 0.01",
    ].join(";");

    const style = document.createElement("style");
    style.textContent = PDF_STYLES;

    const content = document.createElement("div");
    content.innerHTML = buildRegistrationHtml(registration);

    wrapper.appendChild(style);
    wrapper.appendChild(content);
    document.body.appendChild(wrapper);

    await waitForLayout();

    const pdfFileName =
      fileName || getRegistrationExportFileName(registration, "pdf");

    await html2pdf()
      .set({
        margin: [8, 8, 8, 8],
        filename: pdfFileName,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          logging: false,
          scrollX: 0,
          scrollY: 0,
          windowWidth: 794,
          width: 794,
        },
        jsPDF: {
          unit: "pt",
          format: "a4",
          orientation: "portrait",
        },
        pagebreak: {
          mode: ["css", "legacy"],
          avoid: [".footer", ".hero"],
        },
      })
      .from(content)
      .save();
  } catch (error) {
    console.error("PDF export failed:", error);
    throw new Error(
      "Could not generate PDF. Please try again or contact support.",
    );
  } finally {
    if (wrapper?.parentNode) {
      wrapper.parentNode.removeChild(wrapper);
    }
  }
};

export const formatRegistrationMultiRow = (
  registration: TRegistration,
  index?: number,
): Record<string, string | number> => {
  const row: Record<string, string | number> = {};

  if (typeof index === "number") {
    row["SL"] = index + 1;
  }

  row["Registration ID"] = registration._id || "—";
  row["Full Name"] = registration.full_name || "—";
  row["Email"] = registration.email || "—";
  row["Mobile Number"] = registration.mobile_number || "—";
  row["Date of Birth"] = formatDateOnly(registration.date_of_birth);
  row["Gender"] = registration.gender || "—";
  row["Division"] = registration.division || "—";
  row["District"] = registration.district || "—";
  row["Group Division (18+)"] = registration.groupDivision ? "Yes (18+)" : "No";
  row["Current Class/Year"] = registration.current_class_year || "—";
  row["Institution Name"] = registration.institution_name || "—";
  row["Institution Address"] = registration.institution_address || "—";
  row["Mentor Name"] = registration.mentor_name || "N/A";
  row["Mentor Contact"] = registration.mentor_contact || "N/A";
  row["Project Title"] = registration.project_title || "—";
  row["Scientific Field"] = registration.scientific_field || "—";
  row["Project Type"] = registration.is_team_project ? "Team" : "Individual";
  row["Team Member Count"] = registration.is_team_project ? (registration.team_member_count || 1) : 1;
  row["Team Members"] = getTeamMembersText(registration);
  row["Project Abstract"] = registration.project_abstract || "—";
  row["Objectives"] = registration.objectives || "—";
  row["Innovation / Novelty"] = registration.innovation_novelty || "—";
  row["Expected Impact"] = registration.expected_impact || "—";
  row["Video Link"] = registration.video_link || "N/A";
  row["Project Summary PDF"] = registration.project_summary_pdf || "N/A";
  row["Project Proposal"] = registration.project_proposal || "N/A";
  row["Photos / Diagrams"] = registration.photos_diagrams?.length ? registration.photos_diagrams.join(" | ") : "N/A";
  row["Status"] = getStatusMeta(registration.status || "pending").label;
  row["Agreed to Rules"] = registration.agree_rules ? "Yes" : "No";
  row["Information Correct"] = registration.info_correct ? "Yes" : "No";
  row["Project Original"] = registration.project_original ? "Yes" : "No";
  row["Submitted At"] = formatDate(registration.createdAt);
  row["Last Updated"] = formatDate(registration.updatedAt);

  return row;
};

export const exportRegistrationsToExcel = (
  registrations: TRegistration[],
  fileName?: string,
) => {
  if (!registrations || registrations.length === 0) {
    throw new Error("No registration data to export");
  }

  const rows = registrations.map((reg, idx) => formatRegistrationMultiRow(reg, idx));
  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Auto-fit column widths
  const keys = Object.keys(rows[0] || {});
  const colWidths = keys.map((key) => {
    let maxLen = key.length;
    for (let i = 0; i < Math.min(rows.length, 50); i++) {
      const val = String(rows[i][key] ?? "");
      if (val.length > maxLen) {
        maxLen = Math.min(val.length, 45);
      }
    }
    return { wch: Math.max(maxLen + 3, 12) };
  });
  worksheet["!cols"] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Registrations");

  const name =
    fileName ||
    `registrations_export_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, name);
};

export const exportRegistrationsToCsv = (
  registrations: TRegistration[],
  fileName?: string,
) => {
  if (!registrations || registrations.length === 0) {
    throw new Error("No registration data to export");
  }

  const rows = registrations.map((reg, idx) => formatRegistrationMultiRow(reg, idx));
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csvContent = XLSX.utils.sheet_to_csv(worksheet);

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  const name =
    fileName ||
    `registrations_export_${new Date().toISOString().slice(0, 10)}.csv`;
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

