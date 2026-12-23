import "dotenv/config";

export const APP_NAME = "Jordan's Assistant";
export const DEFAULT_AUTO_REPLY = `[Automated Message]
Hello, and thank you for your message. My DMs are closed, and replies sent here will not be received. For all inquiries, please contact Jordan Daniels by email at contact@jordandaniels.site. Your message will be reviewed and answered as soon as possible. Thank you for your understanding.`;

export const CONTACT_EMAIL = "contact@jordandaniels.site";
export const MAILTO_LINK = `mailto:${CONTACT_EMAIL}`;
export const CONTACT_NAME = "Jordan Daniels";

export const LANGUAGES = {
  en: {
    label: "English",
    message: DEFAULT_AUTO_REPLY,
  },
  es: {
    label: "Spanish (Español)",
    message: `[Mensaje Automático]\nHola, y gracias por tu mensaje. Mis mensajes directos (DM) están cerrados y las respuestas enviadas aquí no serán recibidas. Para cualquier consulta, por favor contacta a Jordan Daniels por correo electrónico a contact@jordandaniels.site. Tu mensaje será revisado y respondido lo antes posible. Gracias por tu comprensión.`,
  },
  fr: {
    label: "French (Français)",
    message: `[Message Automatique]\nBonjour et merci pour votre message. Mes messages privés (DM) sont fermés et les réponses envoyées ici ne seront pas reçues. Pour toute demande, veuillez contacter Jordan Daniels par e-mail à contact@jordandaniels.site. Votre message sera examiné et traité dès que possible. Merci de votre compréhension.`,
  },
  de: {
    label: "German (Deutsch)",
    message: `[Automatische Nachricht]\nHallo und vielen Dank für deine Nachricht. Meine Direktnachrichten (DMs) sind geschlossen und Antworten hier werden nicht empfangen. Für alle Anfragen kontaktiere bitte Jordan Daniels per E-Mail an contact@jordandaniels.site. Deine Nachricht wird so schnell wie möglich geprüft und beantwortet. Vielen Dank für dein Verständnis.`,
  },
  pt: {
    label: "Portuguese (Português)",
    message: `[Mensagem Automática]\nOlá, e obrigado pela sua mensagem. Minhas DMs estão fechadas e respostas enviadas aqui não serão recebidas. Para qualquer dúvida ou solicitação, entre em contato com Jordan Daniels por e-mail em contact@jordandaniels.site. Sua mensagem será analisada e respondida o mais breve possível. Obrigado pela compreensão.`,
  },
};

export const EMAIL_TEMPLATES = {
  general: {
    label: "General Inquiry",
    subject: "General Inquiry for Jordan Daniels",
    body: "Hello Jordan,\n\nI am reaching out regarding:\n\nBest regards,",
  },
  business: {
    label: "Business / Project",
    subject: "Business Inquiry — [Your Name / Company]",
    body: "Hello Jordan,\n\nI would like to discuss a business or project opportunity:\n- Overview:\n- Timeline:\n\nBest regards,",
  },
  collab: {
    label: "Sponsorship / Collab",
    subject: "Collaboration / Sponsorship Proposal",
    body: "Hello Jordan,\n\nWe would love to collaborate with you:\n- Brand/Project:\n- Deliverables:\n- Budget:\n\nBest regards,",
  },
  support: {
    label: "Support / Help",
    subject: "Support Request",
    body: "Hello Jordan,\n\nI need assistance with:\n\nBest regards,",
  },
  urgent: {
    label: "Urgent Matter",
    subject: "URGENT: [Brief Topic]",
    body: "Hello Jordan,\n\nThis is a time-sensitive inquiry regarding:\n\nBest regards,",
  },
};

export const PRESETS = {
  default: {
    label: "Closed DMs (Default)",
    title: "Automated Message — DMs Closed",
    color: 0x5865f2,
    getMessage: (customDefault) => customDefault || DEFAULT_AUTO_REPLY,
  },
  business: {
    label: "Business / Inquiry",
    title: "Business & Professional Inquiries",
    color: 0x2b2d31,
    getMessage: () =>
      `[Automated Message — Business Inquiries]\nThank you for reaching out. All business, project, and partnership inquiries are handled exclusively by email. Please send details to **${CONTACT_EMAIL}** and ${CONTACT_NAME} will respond as soon as possible.`,
  },
  away: {
    label: "Away / Busy",
    title: "Currently Away",
    color: 0xfee75c,
    getMessage: () =>
      `[Automated Message — Away]\nThanks for your message! I am currently away and not checking Discord DMs. For urgent or important matters, please email **${CONTACT_EMAIL}**.`,
  },
  holidays: {
    label: "Holiday Season (General)",
    title: "Happy Holidays — Out of Office",
    color: 0xeb459e,
    getMessage: () =>
      `[Automated Message — Holiday Notice]\nHappy Holidays! Thank you for your message. My DMs are closed for the holiday season, and replies here will not be monitored. For any inquiries, please email **${CONTACT_EMAIL}** and I will get back to you after the holidays.`,
  },
  christmas: {
    label: "Christmas",
    title: "Merry Christmas — DMs Closed",
    color: 0xed4245,
    getMessage: () =>
      `[Automated Message — Merry Christmas]\nMerry Christmas! Thank you for reaching out. I am offline for the Christmas holiday and not checking DMs. Please send any inquiries to **${CONTACT_EMAIL}** and they will be answered once I'm back.`,
  },
  new_year: {
    label: "New Year",
    title: "Happy New Year — DMs Closed",
    color: 0xf1c40f,
    getMessage: () =>
      `[Automated Message — Happy New Year]\nHappy New Year! Thank you for your message. My DMs are currently closed. For all inquiries, please email **${CONTACT_EMAIL}** and I'll follow up as soon as possible.`,
  },
  thanksgiving: {
    label: "Thanksgiving",
    title: "Happy Thanksgiving — Out of Office",
    color: 0xe67e22,
    getMessage: () =>
      `[Automated Message — Thanksgiving]\nHappy Thanksgiving! Thank you for your message. I'm taking time away from Discord for the holiday. For any inquiries, please email **${CONTACT_EMAIL}**.`,
  },
  friends_only: {
    label: "Friends Only",
    title: "DMs Restricted to Friends",
    color: 0x57f287,
    getMessage: () =>
      `[Automated Message]\nHello! I only accept Discord DMs from people on my friends list. If you need to reach ${CONTACT_NAME}, please send an email to **${CONTACT_EMAIL}**.`,
  },
  impersonation: {
    label: "Impersonation Warning",
    title: "⚠️ Official Impersonation Warning",
    color: 0xed4245,
    getMessage: () =>
      `[Automated Security Notice — Impersonation Warning]\nPlease be aware that accounts claiming to be **${CONTACT_NAME}** and messaging you with deals, requests, or urgent offers are **impersonators**.\n\n• **${CONTACT_NAME}** does NOT conduct business, handle payments, or ask for personal/account info over Discord DMs.\n• **Official Contact Only:** Every legitimate inquiry or verification must go through **${CONTACT_EMAIL}**.\n• **Stay Safe:** Do not send money, crypto, gift cards, or click unverified links. Block and report any impersonator immediately.`,
  },
  scam_alert: {
    label: "Scam / Phishing Alert",
    title: "🚨 Scam & Phishing Alert",
    color: 0xe74c3c,
    getMessage: () =>
      `[Automated Security Notice — Scam Alert]\nIf you received a DM claiming to be from **${CONTACT_NAME}** about giveaways, investments, crypto, sponsorships, or account verification—**it is a scam**.\n\n• Never share passwords, 2FA codes, tokens, or payment details.\n• All official communication is handled exclusively via **${CONTACT_EMAIL}**.\n• If you are ever unsure whether a message is legitimate, email **${CONTACT_EMAIL}** to verify before taking any action.`,
  },
};

export function getConfig() {
  const token = process.env.DISCORD_TOKEN?.trim();
  const clientId = process.env.CLIENT_ID?.trim();
  const ownerId = process.env.OWNER_ID?.trim() || null;
  const groqApiKey = process.env.GROQ_API_KEY?.trim() || null;
  const groqModel = process.env.GROQ_MODEL?.trim() || "llama-3.3-70b-versatile";
  const defaultEta = process.env.EMAIL_ETA?.trim() || "Within 24–48 hours";

  if (!token) {
    throw new Error("Missing DISCORD_TOKEN in .env");
  }
  if (!clientId) {
    throw new Error("Missing CLIENT_ID in .env");
  }

  return { token, clientId, ownerId, groqApiKey, groqModel, defaultEta };
}
