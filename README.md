# CRUD-Google-SpreadSheets
Making CRUD opertions on Google Spread Sheet using HTML, JS and Google APP SCRIPT.

## Setup

```bash
cp config.example.js config.js
# edit config.js with your Apps Script deployment URL, spreadsheet id and API key
```

`config.js` is git-ignored so credentials stay out of the repository.

## Security notes

This is a purely static site, so anything shipped to the browser (including
`config.js`) is readable by any visitor. The values are identifiers, not
secrets, and must be protected on the Google side:

- **Rotate the previously committed credentials.** The API keys and Apps Script
  deployment URLs that used to live in `main.js` are still in the git history and
  must be considered compromised: delete those keys in the Google Cloud console
  and create a new deployment for the Apps Script.
- **Restrict the API key** to the HTTP referrers of your site and to the Google
  Sheets API only.
- **Share the spreadsheet read-only** ("anyone with the link can view") — the
  browser key only needs read access; writes go through the Apps Script.
- **Validate and authenticate in the Apps Script.** The web app endpoint is
  publicly reachable, so anyone can post rows to the sheet. The script should
  re-validate every field (DNI = 8 digits, cellphone = 9 digits, gender/grade
  from a fixed list, section = 1 letter, length limits) and, ideally, require a
  shared token or a signed-in user before writing. Client-side `pattern` and
  `required` attributes are UX only and are trivially bypassed.
- **Avoid PII in URLs.** Form data (names, DNI, phone numbers) still travels as a
  query string, so it ends up in Apps Script execution logs and browser history.
  Moving the submission to a POST body (add a `doPost` handler to the Apps Script
  and switch `insertValue` to `method: 'POST'` with the params as body) removes
  that exposure.
- **No JSONP.** The submission uses `fetch` with `mode: 'no-cors'` instead of a
  JSONP request, so the response is never executed as script in the page.
