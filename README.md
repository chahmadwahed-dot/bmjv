# Search Volume Checker

A small browser-based keyword tool. Enter a keyword and it automatically requests average monthly search estimates and related keyword ideas from the Google Ads API, or upload a Google Ads Keyword Planner CSV.

## Deploy with live lookup

The frontend is static, but live lookup requires the server-side API function in `api/search-volume.js`. Deploy the repository to Vercel (or another host configured to run Vercel-compatible Node functions). GitHub Pages alone cannot run this API function.

Configure these **server-side environment variables** in the hosting provider; never put their values in `index.html` or expose them to the browser:

- `GOOGLE_ADS_CLIENT_ID` — Google OAuth client ID.
- `GOOGLE_ADS_CLIENT_SECRET` — Google OAuth client secret.
- `GOOGLE_ADS_REFRESH_TOKEN` — refresh token authorized for the Google Ads API.
- `GOOGLE_ADS_DEVELOPER_TOKEN` — Google Ads API developer token.
- `GOOGLE_ADS_CUSTOMER_ID` — Google Ads customer ID to query (dashes are okay).
- `GOOGLE_ADS_LOGIN_CUSTOMER_ID` — optional manager account ID, if requests are made through a manager account.

The account needs Google Ads API access and permission to use Keyword Planning for the customer being queried. Google must approve the developer token/API access. OAuth consent must include the Google Ads API scope (`https://www.googleapis.com/auth/adwords`). A server-side proxy protects secrets; it does not bypass Google Ads account, API approval, or access requirements.

After setting variables, redeploy. Type a keyword and select a country; lookup runs automatically after a short pause. Press Enter or **Check volume** to run immediately. Current country choices are United States, United Kingdom, Canada, Australia, and India; language is English. The backend calls Google Ads API v26 and returns average monthly search estimates, competition, and bid information where supplied.

## Use without API credentials

Open `index.html` locally or host it as a static page and upload a Google Ads Keyword Planner CSV. CSV import works in the browser without credentials. A static GitHub Pages deployment cannot provide automatic live search-volume lookups without a separately deployed backend/API service.

Search volume is an estimate, not a count of actual searches. Google Ads API may return related keyword ideas and may limit access or metrics based on account and API permissions.
