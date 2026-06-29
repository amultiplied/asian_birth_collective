// Fetches directory entries from the "Published" tab of the Google Sheet at build time.
// Requires env vars: GOOGLE_SHEET_ID, GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_PRIVATE_KEY
//
// Sheet columns expected:
//   name, pronouns, section, category, location, services, website, email,
//   instagram, credentials, photo, notes
//
// "section" values: asian-midwives | doulas | health-wellness | bipoc-midwives | community-orgs

const { GoogleSpreadsheet } = require("google-spreadsheet");
const { JWT } = require("google-auth-library");

module.exports = async function () {
  const sheetId = process.env.GOOGLE_SHEET_ID;

  // Fall back to local data during development if no sheet is configured
  if (!sheetId) {
    console.warn("[directory.js] GOOGLE_SHEET_ID not set — using local directory-local.json");
    return require("./directory-local.json");
  }

  const serviceAccountEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, "\n");

  const auth = new JWT({
    email: serviceAccountEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });

  const doc = new GoogleSpreadsheet(sheetId, auth);
  await doc.loadInfo();

  const sheet = doc.sheetsByTitle["Published"];
  if (!sheet) {
    console.warn("[directory.js] No sheet named 'Published' found");
    return [];
  }

  const rows = await sheet.getRows();

  return rows.map((row) => ({
    name: row.get("name") || "",
    pronouns: row.get("pronouns") || "",
    section: (row.get("section") || "").toLowerCase().trim(),
    category: row.get("category") || "",
    location: row.get("location") || "",
    services: row.get("services") || "",
    website: row.get("website") || "",
    email: row.get("email") || "",
    instagram: row.get("instagram") || "",
    credentials: row.get("credentials") || "",
    photo: row.get("photo") || "",
    notes: row.get("notes") || "",
  }));
};
