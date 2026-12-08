const PORTFOLIO_SHEETS = {
  portfolio_items: [
    "id", "kind", "title", "organization", "description", "translations", "period",
    "category", "skill_level", "image_url", "image_type", "logo_url", "certificate_url",
    "certificate_type", "provider_id", "sort_order", "created_at", "updated_at"
  ],
  portfolio_providers: ["id", "name", "logo_url", "sort_order", "created_at"],
  portfolio_site_settings: ["id", "content", "content_en", "updated_at"],
  portfolio_partners: [
    "id", "name", "category", "translations", "website_url", "description", "logo_url",
    "sort_order", "is_active", "created_at", "updated_at"
  ],
  portfolio_work_media: [
    "id", "experience_id", "title", "caption", "alt_text", "translations", "media_url",
    "media_type", "sort_order", "is_published", "created_at", "updated_at"
  ]
};

const JSON_COLUMNS = new Set(["translations", "content", "content_en"]);

function setupPortfolioSpreadsheet() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error("Open this script from the portfolio Google Sheet, then run setup again.");
  }

  PropertiesService.getScriptProperties()
    .setProperty("PORTFOLIO_SPREADSHEET_ID", spreadsheet.getId());

  Object.keys(PORTFOLIO_SHEETS).forEach((sheetName) => {
    const sheet = spreadsheet.getSheetByName(sheetName) || spreadsheet.insertSheet(sheetName);
    const headers = PORTFOLIO_SHEETS[sheetName];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
  });

  const spreadsheetUrl = spreadsheet.getUrl();
  Logger.log(spreadsheetUrl);
  return spreadsheetUrl;
}

function migratePublicSupabaseData() {
  const properties = PropertiesService.getScriptProperties();
  const spreadsheetId = properties.getProperty("PORTFOLIO_SPREADSHEET_ID");
  const supabaseUrl = properties.getProperty("SUPABASE_URL");
  const anonKey = properties.getProperty("SUPABASE_ANON_KEY");
  if (!spreadsheetId || !supabaseUrl || !anonKey) {
    throw new Error("Set PORTFOLIO_SPREADSHEET_ID, SUPABASE_URL, and SUPABASE_ANON_KEY in Script Properties first.");
  }

  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const migratedCounts = {};
  Object.keys(PORTFOLIO_SHEETS).forEach((tableName) => {
    const queryOptions = {
      portfolio_items: "&order=sort_order.asc,created_at.asc",
      portfolio_providers: "&order=sort_order.asc",
      portfolio_site_settings: "&id=eq.main",
      portfolio_partners: "&is_active=eq.true&order=sort_order.asc,name.asc",
      portfolio_work_media: "&is_published=eq.true&order=sort_order.asc,created_at.desc"
    };
    const url = supabaseUrl.replace(/\/+$/, "")
      + "/rest/v1/" + tableName + "?select=*" + queryOptions[tableName];
    const response = UrlFetchApp.fetch(url, {
      headers: {
        apikey: anonKey,
        Authorization: "Bearer " + anonKey,
        Accept: "application/json"
      },
      muteHttpExceptions: true
    });
    if (response.getResponseCode() !== 200) {
      throw new Error("Could not read " + tableName + " from Supabase (HTTP "
        + response.getResponseCode() + "). Keep Supabase active and verify the project URL/key and public read access.");
    }

    const rows = JSON.parse(response.getContentText());
    if (!Array.isArray(rows)) {
      throw new Error("Supabase returned an invalid response for " + tableName + ".");
    }
    replaceSheetRows_(spreadsheet, tableName, rows);
    migratedCounts[tableName] = rows.length;
  });

  Logger.log(JSON.stringify(migratedCounts));
  return migratedCounts;
}

function doGet() {
  try {
    const spreadsheetId = PropertiesService.getScriptProperties()
      .getProperty("PORTFOLIO_SPREADSHEET_ID");
    if (!spreadsheetId) {
      throw new Error("Spreadsheet is not configured.");
    }

    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const items = readSheetRows_(spreadsheet, "portfolio_items");
    const providers = readSheetRows_(spreadsheet, "portfolio_providers");
    const settingsRows = readSheetRows_(spreadsheet, "portfolio_site_settings");
    const partners = readSheetRows_(spreadsheet, "portfolio_partners")
      .filter((row) => row.is_active === true || String(row.is_active).toLowerCase() === "true");
    const workMedia = readSheetRows_(spreadsheet, "portfolio_work_media")
      .filter((row) => row.is_published === true || String(row.is_published).toLowerCase() === "true");
    const settingsRow = settingsRows.find((row) => row.id === "main") || {};

    return jsonOutput_({
      items: items,
      providers: providers,
      settings: {
        content: settingsRow.content || {},
        content_en: settingsRow.content_en || {}
      },
      partners: partners,
      workMedia: workMedia
    });
  } catch (error) {
    console.error(error);
    return jsonOutput_({ error: "Portfolio data is not initialized." });
  }
}

function replaceSheetRows_(spreadsheet, sheetName, rows) {
  const sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error("Missing sheet " + sheetName + ". Run setupPortfolioSpreadsheet first.");
  }
  const headers = PORTFOLIO_SHEETS[sheetName];
  sheet.clearContents();
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.setFrozenRows(1);
  if (!rows.length) return;

  const values = rows.map((row) => headers.map((header) => {
    let value = Object.prototype.hasOwnProperty.call(row, header) ? row[header] : "";
    if (JSON_COLUMNS.has(header) && value !== null && value !== undefined) {
      value = JSON.stringify(value);
    }
    if (value === null || value === undefined) return "";
    if (typeof value === "string" && /^[=+\-@]/.test(value)) return "'" + value;
    return value;
  }));
  sheet.getRange(2, 1, values.length, headers.length).setValues(values);
}

function readSheetRows_(spreadsheet, sheetName) {
  const sheet = spreadsheet.getSheetByName(sheetName);
  if (!sheet) {
    throw new Error("Missing sheet " + sheetName + ". Run setupPortfolioSpreadsheet first.");
  }
  const values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];

  const headers = values[0].map((value) => String(value));
  return values.slice(1).filter((row) => row.some((value) => value !== ""))
    .map((row) => headers.reduce((result, header, index) => {
      let value = row[index];
      if (value === "") value = null;
      if (JSON_COLUMNS.has(header) && typeof value === "string" && value.trim()) {
        value = JSON.parse(value);
      }
      result[header] = value;
      return result;
    }, {}));
}

function jsonOutput_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
