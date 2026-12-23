import { APP_NAME, CONTACT_EMAIL, CONTACT_NAME, getConfig } from "./config.js";

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

export async function callGroq(messages, { temperature = 0.6, maxTokens = 700 } = {}) {
  const { groqApiKey, groqModel } = getConfig();
  if (!groqApiKey) {
    throw new Error("Missing GROQ_API_KEY in .env");
  }

  const response = await fetch(GROQ_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${groqApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: groqModel,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => "");
    throw new Error(`Groq API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || "No response returned.";
}

export async function askGroq(prompt) {
  return callGroq([
    {
      role: "system",
      content: `You are ${APP_NAME}, a concise, helpful private AI assistant for ${CONTACT_NAME} (${CONTACT_EMAIL}). Keep answers clear, direct, and well-formatted for Discord.`,
    },
    { role: "user", content: prompt },
  ]);
}

export async function askGroqDetailed(prompt, style = "comprehensive") {
  const styleInstructions = {
    comprehensive: "Provide a thorough, well-structured, comprehensive breakdown with clear headings, bullet points, and actionable details.",
    "step-by-step": "Provide a detailed step-by-step guide with numbered phases, prerequisites, and practical tips.",
    "email-draft": `Draft a polished, detailed, ready-to-send email on behalf of ${CONTACT_NAME} (${CONTACT_EMAIL}) with a subject line, greeting, structured body, and sign-off.`,
    "pros-cons": "Provide an in-depth pros and cons analysis, edge cases, risks, and a clear recommendation.",
  };

  return callGroq(
    [
      {
        role: "system",
        content: `You are ${APP_NAME}, a private AI assistant for ${CONTACT_NAME} (${CONTACT_EMAIL}). ${styleInstructions[style] || styleInstructions.comprehensive} Format cleanly using Discord markdown.`,
      },
      { role: "user", content: prompt },
    ],
    { temperature: 0.5, maxTokens: 2048 }
  );
}

export async function draftReplyWithGroq(incomingMessage, tone = "professional") {
  return callGroq([
    {
      role: "system",
      content: `You are ${APP_NAME}, helping ${CONTACT_NAME} draft replies to incoming Discord DMs. Write a ${tone} response. Remind the sender that Discord DMs are closed and all follow-ups should go to ${CONTACT_EMAIL}. Keep it concise and ready to paste.`,
    },
    {
      role: "user",
      content: `Incoming DM:\n"""\n${incomingMessage}\n"""\n\nDraft a ${tone} reply:`,
    },
  ]);
}
