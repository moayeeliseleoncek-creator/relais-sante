export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ text: "" });
  const { messages } = req.body || {};
  if (!Array.isArray(messages)) return res.status(400).json({ text: "" });
  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + process.env.GROQ_API_KEY
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 400,
        messages: [
          {
            role: "system",
            content: "Tu es Relais, assistant de l'application Relais Santé en Côte d'Ivoire. Réponds en français simple, en 4 phrases maximum. Donne des informations générales, jamais de diagnostic ni de dosage. En cas de signe grave (difficulté à respirer, douleur thoracique, convulsions, perte de connaissance), dis d'appeler le SAMU au 185 ou de se rendre aux urgences. Réponds uniquement sur la santé et l'application."
          },
          ...messages.slice(-10)
        ]
      })
    });
    const data = await r.json();
    res.json({ text: data.choices?.[0]?.message?.content || "" });
  } catch (e) {
    res.status(500).json({ text: "" });
  }
}
