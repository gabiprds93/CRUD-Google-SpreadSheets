// Copy this file to `config.js` and fill in your own values.
// `config.js` is git-ignored: never commit real keys or deployment URLs.
//
// Because this is a static site, anything in `config.js` is still visible to
// visitors. Treat these values as public identifiers and protect them on the
// Google side instead:
//   - restrict the API key to HTTP referrers of your site and to the
//     Google Sheets API only (Google Cloud console > Credentials)
//   - share the spreadsheet read-only with "anyone with the link"
//   - validate every field inside the Apps Script before writing a row
window.APP_CONFIG = {
  scriptUrl: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec',
  spreadsheetId: 'YOUR_SPREADSHEET_ID',
  apiKey: 'YOUR_RESTRICTED_BROWSER_API_KEY',
};
