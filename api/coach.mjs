export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') return res.status(200).end();

    try {
        // Deve corrispondere al nome su Vercel senza spazi!
        const apiKey = process.env.Gemini_API_Key;
        if (!apiKey) throw new Error("GEMINI_API_KEY is missing on Vercel");
        console.log("API key found:", apiKey.substring(0, 5) + "...");

        const { stats } = req.body;

        // Usiamo l'endpoint v1 (più stabile) invece di v1beta
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `You are a competitive Valorant coach. Respond strictly in English.
                               Player stats: KD ${stats.kd}, HS ${stats.hs}%.
                               Reply ONLY with a valid JSON object (no markdown, no extra text) in this exact format: {"summary": "...", "tip": "..."}`
                    }]
                }]
            })
        });

        const data = await response.json();

        if (data.error) {
            throw new Error(data.error.message);
        }

        // Estrazione sicura del testo
        const aiText = data.candidates[0].content.parts[0].text;
        const cleanJson = aiText.replace(/```json|```/g, "").trim();

        return res.status(200).json(JSON.parse(cleanJson));

    } catch (error) {
        return res.status(200).json({
            summary: "Connection error",
            tip: "Details: " + error.message
        });
    }
}

