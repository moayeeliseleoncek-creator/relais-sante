export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ text: "Méthode non autorisée." });
  }

  const { messages } = req.body || {};

  if (!Array.isArray(messages)) {
    return res.status(400).json({ text: "Le champ messages est invalide." });
  }

  if (!process.env.GROQ_API_KEY) {
    console.error("GROQ_API_KEY est absente des variables d'environnement.");
    return res.status(500).json({ text: "Configuration API manquante." });
  }

  try {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`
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

    if (!r.ok) {
      console.error("Erreur Groq:", r.status, data);
      return res.status(502).json({
        text: `Erreur du service IA (HTTP ${r.status}).`
      });
    }

    const text = data.choices?.[0]?.message?.content;

    if (!text) {
      console.error("Réponse Groq sans texte:", data);
      return res.status(502).json({ text: "Le service IA n'a pas renvoyé de réponse." });
    }

    return res.status(200).json({ text });
  } catch (e) {
    console.error("Erreur API Relais Santé:", e);
    return res.status(500).json({ text: "Erreur interne de l'API." });
  }
}
