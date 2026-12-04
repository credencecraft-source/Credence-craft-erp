const PLATFORM_LEADS_SPREADSHEET_ID = "1Di1826DLE3ApY4KfnIgKxQ_YFlrmoxMn6h_ykf-oXcc";
const PLATFORM_LEADS_SHEET_NAME = "";
const PLATFORM_LEADS_MAX_ROWS = 500;
const PLATFORM_LEADS_HEADER_ALIASES = {
  name: ["name", "full name", "contact name", "contact person"],
  email: ["email", "email address", "e-mail"],
  mobile: ["mobile", "mobile number", "phone", "phone number", "whatsapp", "whatsapp number"],
  companyName: ["company name", "company", "business name", "organization"],
  city: ["city", "location"],
  source: ["source", "lead source"],
  natureOfBusiness: ["nature of business", "business type", "requirement", "message"],
};
const PLATFORM_LEADS_STANDARD_HEADERS = new Set(
  Object.values(PLATFORM_LEADS_HEADER_ALIASES).reduce((headers, aliases) => headers.concat(aliases), [])
    .map(normalizeHeader_),
);

function doGet() {
  try {
    const spreadsheet = SpreadsheetApp.openById(PLATFORM_LEADS_SPREADSHEET_ID);
    const sheet = PLATFORM_LEADS_SHEET_NAME
      ? spreadsheet.getSheetByName(PLATFORM_LEADS_SHEET_NAME)
      : spreadsheet.getSheets()[0];
    if (!sheet) return jsonResponse_({ ok: false, error: "Sheet not found" });

    const values = sheet.getDataRange().getDisplayValues();
    if (values.length < 2) return jsonResponse_({ ok: true, leads: [] });

    const headerIndexes = new Map();
    values[0].forEach((header, index) => {
      headerIndexes.set(normalizeHeader_(header), index);
    });
    const hasHeader = (aliases) => aliases.some((alias) => headerIndexes.has(normalizeHeader_(alias)));
    if (
      !hasHeader(PLATFORM_LEADS_HEADER_ALIASES.name)
      || !hasHeader(PLATFORM_LEADS_HEADER_ALIASES.email) && !hasHeader(PLATFORM_LEADS_HEADER_ALIASES.mobile)
    ) {
      return jsonResponse_({
        ok: false,
        code: "MISSING_REQUIRED_HEADERS",
        error: "The first row must include a Name header and at least one Email or Mobile header.",
      });
    }

    const leads = [];
    for (let rowIndex = 1; rowIndex < values.length; rowIndex += 1) {
      const row = values[rowIndex];
      if (!row.some((cell) => String(cell).trim())) continue;
      if (leads.length >= PLATFORM_LEADS_MAX_ROWS) {
        return jsonResponse_({ ok: false, error: "Too many lead rows" });
      }
      const otherValues = [];
      row.forEach((cell, index) => {
        const header = normalizeHeader_(values[0][index]);
        const value = String(cell || "").trim();
        if (value && !PLATFORM_LEADS_STANDARD_HEADERS.has(header)) otherValues.push(value);
      });
      leads.push({
        name: cellByHeader_(row, headerIndexes, PLATFORM_LEADS_HEADER_ALIASES.name),
        email: cellByHeader_(row, headerIndexes, PLATFORM_LEADS_HEADER_ALIASES.email),
        mobile: cellByHeader_(row, headerIndexes, PLATFORM_LEADS_HEADER_ALIASES.mobile),
        companyName: cellByHeader_(row, headerIndexes, PLATFORM_LEADS_HEADER_ALIASES.companyName),
        city: cellByHeader_(row, headerIndexes, PLATFORM_LEADS_HEADER_ALIASES.city),
        source: cellByHeader_(row, headerIndexes, PLATFORM_LEADS_HEADER_ALIASES.source) || "Google Sheets",
        natureOfBusiness: cellByHeader_(row, headerIndexes, PLATFORM_LEADS_HEADER_ALIASES.natureOfBusiness),
        other: otherValues.join(", "),
      });
    }

    return jsonResponse_({ ok: true, leads: leads });
  } catch {
    console.error("Platform lead sheet sync failed");
    return jsonResponse_({ ok: false, error: "Unable to read the configured leads sheet" });
  }
}

function cellByHeader_(row, indexes, aliases) {
  for (const alias of aliases) {
    const index = indexes.get(normalizeHeader_(alias));
    if (index !== undefined) return String(row[index] || "").trim();
  }
  return "";
}

function normalizeHeader_(value) {
  return String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
