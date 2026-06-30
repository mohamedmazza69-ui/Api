// api/matches.js
// Deploy this as a Vercel Serverless Function (or adapt for Netlify/Render).
//
// Setup on Vercel:
// 1. Create a new project, put this file at:  api/matches.js
// 2. In Vercel dashboard -> Project Settings -> Environment Variables,
//    add: FOOTBALL_DATA_KEY = <your football-data.org key>
//    (never put the key directly in this file)
// 3. Deploy. Your endpoint will be:
//    https://your-project.vercel.app/api/matches
// 4. In the Mazza app, point fetch() at that URL instead of
//    api.football-data.org directly — no API key needed in the browser.

export default async function handler(req, res) {
  // Allow your frontend to call this (loosen/tighten as needed)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const apiKey = process.env.FOOTBALL_DATA_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing FOOTBALL_DATA_KEY env var on server" });
  }

  try {
    const upstream = await fetch(
      "https://api.football-data.org/v4/matches?status=SCHEDULED",
      { headers: { "X-Auth-Token": apiKey } }
    );

    if (!upstream.ok) {
      const text = await upstream.text();
      return res.status(upstream.status).json({ error: "Upstream error", detail: text });
    }

    const data = await upstream.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: "Proxy request failed", detail: String(err) });
  }
}
