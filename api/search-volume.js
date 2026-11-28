// Vercel serverless function. Keep all Google Ads credentials in server-side environment variables.
const GEO_NAMES = { '2840': 'United States', '2826': 'United Kingdom', '2124': 'Canada', '2036': 'Australia', '2356': 'India' };
const ALLOWED_GEOS = new Set(Object.keys(GEO_NAMES));

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST to request keyword estimates.' });
  }

  const { GOOGLE_ADS_CLIENT_ID, GOOGLE_ADS_CLIENT_SECRET, GOOGLE_ADS_REFRESH_TOKEN, GOOGLE_ADS_DEVELOPER_TOKEN, GOOGLE_ADS_CUSTOMER_ID, GOOGLE_ADS_LOGIN_CUSTOMER_ID } = process.env;
  const required = { GOOGLE_ADS_CLIENT_ID, GOOGLE_ADS_CLIENT_SECRET, GOOGLE_ADS_REFRESH_TOKEN, GOOGLE_ADS_DEVELOPER_TOKEN, GOOGLE_ADS_CUSTOMER_ID };
  const missing = Object.entries(required).filter(([, value]) => !value).map(([name]) => name);
  if (missing.length) return res.status(503).json({ error: `Live lookup is not configured. Set these server environment variables: ${missing.join(', ')}.` });

  const keyword = typeof req.body?.keyword === 'string' ? req.body.keyword.trim() : '';
  const geo = String(req.body?.geoTargetConstant || '2840');
  if (!keyword || keyword.length > 200) return res.status(400).json({ error: 'Enter a keyword between 1 and 200 characters.' });
  if (!ALLOWED_GEOS.has(geo)) return res.status(400).json({ error: 'Choose a supported target country.' });

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: GOOGLE_ADS_CLIENT_ID, client_secret: GOOGLE_ADS_CLIENT_SECRET, refresh_token: GOOGLE_ADS_REFRESH_TOKEN, grant_type: 'refresh_token' })
    });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) {
      console.error('Google OAuth token refresh failed:', tokenData.error || tokenResponse.status);
      return res.status(502).json({ error: 'Could not authenticate with Google Ads. Check the server OAuth credentials and refresh token.' });
    }

    const customerId = GOOGLE_ADS_CUSTOMER_ID.replace(/-/g, '');
    const headers = { Authorization: `Bearer ${tokenData.access_token}`, 'developer-token': GOOGLE_ADS_DEVELOPER_TOKEN, 'Content-Type': 'application/json' };
    if (GOOGLE_ADS_LOGIN_CUSTOMER_ID) headers['login-customer-id'] = GOOGLE_ADS_LOGIN_CUSTOMER_ID.replace(/-/g, '');
    const googleResponse = await fetch(`https://googleads.googleapis.com/v26/customers/${encodeURIComponent(customerId)}:generateKeywordIdeas`, {
      method: 'POST', headers,
      body: JSON.stringify({ keywordSeed: { keywords: [keyword] }, geoTargetConstants: [`geoTargetConstants/${geo}`], language: 'languageConstants/1000', keywordPlanNetwork: 'GOOGLE_SEARCH' })
    });
    const googleData = await googleResponse.json();
    if (!googleResponse.ok) {
      const googleMessage = googleData.error?.message;
      console.error('Google Ads API request failed:', googleResponse.status, googleMessage || 'Unknown error');
      return res.status(502).json({ error: googleMessage ? `Google Ads API: ${googleMessage}` : 'Google Ads could not return keyword estimates. Verify API access and customer settings.' });
    }

    const results = (googleData.results || []).map(item => ({
      keyword: item.text || keyword,
      volume: item.keywordIdeaMetrics?.avgMonthlySearches == null ? null : Number(item.keywordIdeaMetrics.avgMonthlySearches),
      competition: item.keywordIdeaMetrics?.competition || '—',
      bid: item.keywordIdeaMetrics?.highTopOfPageBidMicros ? (Number(item.keywordIdeaMetrics.highTopOfPageBidMicros) / 1000000).toFixed(2) : '—'
    }));
    return res.status(200).json({ location: GEO_NAMES[geo], results });
  } catch (error) {
    console.error('Keyword lookup failed:', error.message);
    return res.status(502).json({ error: 'The keyword estimate service is temporarily unavailable. Please try again.' });
  }
};
