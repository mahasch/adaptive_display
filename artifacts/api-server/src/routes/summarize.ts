import { Router } from "express";
import Anthropic from "@anthropic-ai/sdk";

const router = Router();

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

router.post("/summarize", async (req, res) => {
  const { body } = req.body as { body?: string };
  if (!body || typeof body !== "string") {
    res.status(400).json({ error: "body required" });
    return;
  }
  try {
    const msg = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 200,
      messages: [
        {
          role: "user",
          content: `Summarize this email in exactly 2 sentences. Be specific, direct, and capture the main ask or key information. No preamble.\n\nEmail:\n${body}`,
        },
      ],
    });
    const summary = msg.content[0].type === "text" ? msg.content[0].text : "";
    res.json({ summary });
  } catch (err) {
    req.log.error({ err }, "summarize failed");
    res.status(500).json({ error: "summarize failed" });
  }
});

export default router;
