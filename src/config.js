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
  halloween: {
    label: "Halloween",
    title: "🎃 Happy Halloween — DMs Closed",
    color: 0xe67e22,
    getMessage: () =>
      `[Automated Message — Halloween]\nHappy Halloween! I'm offline for the evening and not checking Discord DMs. For any inquiries, please email **${CONTACT_EMAIL}**.`,
  },
  valentines: {
    label: "Valentine's Day",
    title: "❤️ Happy Valentine's Day — DMs Closed",
    color: 0xeb459e,
    getMessage: () =>
      `[Automated Message — Valentine's Day]\nThanks for your message! I'm away for Valentine's Day and not monitoring DMs. Please send any inquiries to **${CONTACT_EMAIL}**.`,
  },
  easter: {
    label: "Easter",
    title: "🐣 Happy Easter — Out of Office",
    color: 0x57f287,
    getMessage: () =>
      `[Automated Message — Easter]\nHappy Easter! I'm spending time offline for the holiday. For all inquiries, please email **${CONTACT_EMAIL}** and I'll respond as soon as possible.`,
  },
  july4: {
    label: "4th of July",
    title: "🎆 Happy 4th of July — DMs Closed",
    color: 0x3498db,
    getMessage: () =>
      `[Automated Message — 4th of July]\nHappy Independence Day! I'm offline for the holiday and not checking DMs. Please reach out via **${CONTACT_EMAIL}**.`,
  },
  birthday: {
    label: "Birthday (Offline)",
    title: "🎂 Taking a Birthday Break",
    color: 0xf1c40f,
    getMessage: () =>
      `[Automated Message]\nThank you for the message! I'm taking a break for my birthday and won't be checking Discord DMs. For anything important, please email **${CONTACT_EMAIL}**.`,
  },
  vacation: {
    label: "On Vacation / Traveling",
    title: "✈️ Traveling — Limited Access",
    color: 0x1abc9c,
    getMessage: () =>
      `[Automated Message — Traveling]\nI'm currently traveling / on vacation with limited internet access and closed DMs. Please send all inquiries to **${CONTACT_EMAIL}** and I'll reply when I return.`,
  },
  sleeping: {
    label: "Sleeping / Night Mode",
    title: "🌙 Offline / Sleeping",
    color: 0x2c3e50,
    getMessage: () =>
      `[Automated Message — Night Mode]\nI'm currently offline for the night. My Discord DMs are closed—please email **${CONTACT_EMAIL}** and your message will be reviewed as soon as possible.`,
  },
  studying: {
    label: "Studying / Exams",
    title: "📚 Focus Mode — Studying",
    color: 0x9b59b6,
    getMessage: () =>
      `[Automated Message — Focus Mode]\nI'm currently focused on studying / coursework and not checking Discord DMs. Please send any inquiries to **${CONTACT_EMAIL}**.`,
  },
  gaming: {
    label: "In-Game / AFK",
    title: "🎮 Currently In-Game / AFK",
    color: 0x7289da,
    getMessage: () =>
      `[Automated Message — AFK]\nI'm currently in-game / AFK and not reading DMs. If you have an inquiry for ${CONTACT_NAME}, please email **${CONTACT_EMAIL}**.`,
  },
  sick: {
    label: "Sick / Resting",
    title: "🤒 Resting — Offline",
    color: 0x95a5a6,
    getMessage: () =>
      `[Automated Message]\nI'm currently unwell and taking time to rest, so I'm not checking Discord DMs. Please email **${CONTACT_EMAIL}** and I'll get back to you when I'm feeling better.`,
  },
  weekend: {
    label: "Weekend Break",
    title: "☀️ Weekend — Back Monday",
    color: 0xf39c12,
    getMessage: () =>
      `[Automated Message — Weekend]\nThanks for reaching out! I'm offline for the weekend. Please email **${CONTACT_EMAIL}** and your message will be reviewed during the week.`,
  },
  support: {
    label: "Support / Help Request",
    title: "🛠️ Support Inquiries",
    color: 0x3498db,
    getMessage: () =>
      `[Automated Message — Support]\nI don't provide support through Discord DMs. Please email **${CONTACT_EMAIL}** with a clear description of your issue, screenshots (if applicable), and any relevant details.`,
  },
  feedback: {
    label: "Feedback / Suggestions",
    title: "💡 Feedback & Suggestions",
    color: 0x2ecc71,
    getMessage: () =>
      `[Automated Message — Feedback]\nThank you for wanting to share feedback! Since my DMs are closed, please send your suggestions or thoughts to **${CONTACT_EMAIL}**.`,
  },
  hiring: {
    label: "Not Hiring / No Services",
    title: "🚫 Not Looking for Services",
    color: 0x99aab5,
    getMessage: () =>
      `[Automated Message]\nThank you for reaching out, but I am not currently hiring or looking for paid services/promotions. For any formal inquiries, please email **${CONTACT_EMAIL}**.`,
  },
  verify_email: {
    label: "Email Verification Required",
    title: "🔐 Email Verification Required",
    color: 0xe74c3c,
    getMessage: () =>
      `[Automated Security Notice]\nFor security reasons, I do not verify identities or confirm requests over Discord DMs. Please send an email to **${CONTACT_EMAIL}** so we can verify via an official channel.`,
  },
};

export const SCAM_PRESETS = {
  fake_alt: {
    label: "Fake Alt / Impersonator",
    title: "⚠️ Warning: Fake Alt Account Impersonation",
    color: 0xed4245,
    getMessage: () =>
      `[Security Warning — Fake Alt Account]\nI do **not** use alternate or backup Discord accounts to message people about deals, favors, or urgent requests. Anyone claiming to be **${CONTACT_NAME}** from another account is an impersonator.\n\nVerify everything by emailing **${CONTACT_EMAIL}**.`,
  },
  crypto_scam: {
    label: "Crypto / Investment Scam",
    title: "🚨 Crypto & Investment Scam Warning",
    color: 0xe74c3c,
    getMessage: () =>
      `[Security Warning — Crypto / Investment Scam]\n**${CONTACT_NAME}** will **never** DM you about crypto investments, trading signals, wallet connections, NFTs, or guaranteed returns. Any account sending these messages is a scammer—block and report them immediately.`,
  },
  giveaway_scam: {
    label: "Fake Giveaway / Nitro Scam",
    title: "🎁 Fake Giveaway & Nitro Scam Warning",
    color: 0xe67e22,
    getMessage: () =>
      `[Security Warning — Fake Giveaway]\nIf someone using my name or avatar says you won Nitro, cash, or a prize and asks you to click a link or pay a fee—**it is a scam**. Official announcements never happen through random DMs.`,
  },
  promo_scam: {
    label: "Fake Paid Promo / Sponsorship",
    title: "💼 Fake Sponsorship & Promo Warning",
    color: 0xed4245,
    getMessage: () =>
      `[Security Warning — Fake Sponsorship]\nAll real sponsorship and promo discussions are handled **exclusively** through **${CONTACT_EMAIL}**. Do not send upfront payments, deposits, or account access to anyone claiming to represent ${CONTACT_NAME} on Discord.`,
  },
  phishing_2fa: {
    label: "2FA / Login / Token Phishing",
    title: "🔐 Account & 2FA Phishing Warning",
    color: 0x992d22,
    getMessage: () =>
      `[Security Warning — Phishing Attempt]\n**${CONTACT_NAME}** will **never** ask for your password, 2FA backup codes, QR code scan, or Discord token. Never share login details or scan unknown QR codes.`,
  },
  fake_support: {
    label: "Fake Support / Staff Impersonation",
    title: "🛡️ Fake Support & Staff Warning",
    color: 0xed4245,
    getMessage: () =>
      `[Security Warning — Fake Support]\nNeither **${CONTACT_NAME}** nor Discord staff will ever DM you asking to "verify" your account, appeal a fake report, or move to another platform. Block and report immediately.`,
  },
  giftcard_scam: {
    label: "Gift Card / Emergency Money Scam",
    title: "💳 Money & Gift Card Scam Warning",
    color: 0xe74c3c,
    getMessage: () =>
      `[Security Warning — Financial Scam]\nI will **never** ask you to buy gift cards, send PayPal/CashApp/Zelle transfers, or lend money over Discord DMs. If an account asks for funds under my name, it is compromised or fake.`,
  },
  malware_link: {
    label: "Malware / Suspicious File or Link",
    title: "☣️ Malware & Suspicious Link Warning",
    color: 0x992d22,
    getMessage: () =>
      `[Security Warning — Suspicious Link / File]\nDo **not** download `.concat(
        "`"
      ) + `.exe\`, \`.zip\`, or unknown scripts, and do **not** click unverified links sent by someone pretending to be **${CONTACT_NAME}**. Confirm all files and links via **${CONTACT_EMAIL}** first.`,
  },
  commission_scam: {
    label: "Fake Commission / Freelance Scam",
    title: "🎨 Fake Commission & Freelance Warning",
    color: 0xe67e22,
    getMessage: () =>
      `[Security Warning — Commission Scam]\nAll legitimate freelance, design, or development inquiries go through **${CONTACT_EMAIL}**. Beware of fake payment screenshots, overpayment scams, or "test project" malware files.`,
  },
  hacked_claim: {
    label: "Fake Hacked / Locked Account Claim",
    title: "🔓 Fake 'I Got Hacked' Impersonation",
    color: 0xed4245,
    getMessage: () =>
      `[Security Warning — Impersonation]\nIf a new account messages you claiming "${CONTACT_NAME} got hacked / locked out, add this account instead" without confirmation from **${CONTACT_EMAIL}**, do **not** trust it.`,
  },
  fake_collab: {
    label: "Fake Collab / Game Test Scam",
    title: "🎮 Fake Game Test & Collab Warning",
    color: 0xe74c3c,
    getMessage: () =>
      `[Security Warning — Fake Playtest / Collab]\nBe careful of scammers impersonating **${CONTACT_NAME}** and asking you to download a "beta game", "playtest build", or "collab tool". Never run unverified executables.`,
  },
  report_verify: {
    label: "Report & Verify Notice",
    title: "📢 Report Impersonators & Verify by Email",
    color: 0xfee75c,
    getMessage: () =>
      `[Security Notice]\nIf you spotted someone impersonating **${CONTACT_NAME}**, please:\n1. **Block & Report** the account to Discord.\n2. **Do not** engage or send any info.\n3. Forward screenshots or their user ID to **${CONTACT_EMAIL}**.`,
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
