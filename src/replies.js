import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  MessageFlags,
} from "discord.js";
import {
  APP_NAME,
  CONTACT_EMAIL,
  CONTACT_NAME,
  LANGUAGES,
  MAILTO_LINK,
  PRESETS,
  SCAM_PRESETS,
  getConfig,
} from "./config.js";

function getEffectiveEta(responseEta) {
  return responseEta || getConfig().defaultEta;
}

export const EMAIL_BUTTON_ID = "email-info-btn";

/**
 * Sends a message without the "/command" header whenever Discord permits channel.send
 * (e.g. in servers where the bot is installed), then deletes the ephemeral ack.
 * Falls back to interaction.reply in 1-on-1 DMs where Discord requires it.
 */
export async function sendClean(interaction, payload) {
  if (interaction.inGuild() && interaction.channel?.isTextBased?.()) {
    try {
      await interaction.channel.send(payload);
      await interaction.reply({ content: "Sent!", flags: MessageFlags.Ephemeral });
      await interaction.deleteReply().catch(() => {});
      return;
    } catch {
      // Bot lacks Send Messages or is only User-Installed here -> fall back to interaction.reply
    }
  }
  await interaction.reply(payload);
}

export const PANEL_BUTTONS = {
  PRESET_DEFAULT: "panel-preset-default",
  PRESET_AWAY: "panel-preset-away",
  PRESET_HOLIDAYS: "panel-preset-holidays",
  TOGGLE_MODE: "panel-toggle-mode",
  EDIT_REPLY: "panel-edit-reply",
};

export function buildEmailActionRow() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(EMAIL_BUTTON_ID)
      .setLabel(`Email ${CONTACT_EMAIL}`)
      .setStyle(ButtonStyle.Primary)
  );
}

function applyTheme(embed, theme, fallbackColor, fallbackFooter) {
  const color = theme?.color ?? fallbackColor;
  const footer = theme?.footer || fallbackFooter;
  embed.setColor(color).setFooter({ text: footer });

  if (theme?.thumbnailUrl) {
    embed.setThumbnail(theme.thumbnailUrl);
  }
  return embed;
}

export function buildAutoReplyText({
  presetKey = "default",
  customDefault = null,
  note = null,
  lang = "en",
}) {
  let base;
  if (lang && lang !== "en" && LANGUAGES[lang]) {
    base = LANGUAGES[lang].message;
  } else {
    const preset = PRESETS[presetKey] || PRESETS.default;
    base = preset.getMessage(customDefault);
  }
  return note ? `${base}\n\n**Note:** ${note}` : base;
}

export function buildAutoReplyPayload({
  presetKey = "default",
  customDefault = null,
  note = null,
  plain = false,
  lang = "en",
  theme = null,
  responseEta = null,
}) {
  const preset = PRESETS[presetKey] || PRESETS.default;
  const text = buildAutoReplyText({ presetKey, customDefault, note, lang });
  const eta = getEffectiveEta(responseEta);

  if (plain) {
    return { content: `${text}\n\nEmail: ${MAILTO_LINK}\nExpected Reply: ${eta}` };
  }

  const langSuffix = lang && lang !== "en" && LANGUAGES[lang] ? ` (${LANGUAGES[lang].label})` : "";
  const embed = new EmbedBuilder()
    .setTitle(`${preset.title}${langSuffix}`)
    .setDescription(text)
    .addFields(
      { name: "Contact", value: CONTACT_NAME, inline: true },
      { name: "Email", value: `[${CONTACT_EMAIL}](${MAILTO_LINK})`, inline: true },
      { name: "Expected Reply", value: eta, inline: true }
    )
    .setTimestamp();

  applyTheme(embed, theme, preset.color, `${APP_NAME} • Replies here are not monitored`);

  return { embeds: [embed], components: [buildEmailActionRow()] };
}

export function buildScamPresetPayload({
  presetKey,
  impersonator = null,
  plain = false,
  theme = null,
  responseEta = null,
}) {
  const preset = SCAM_PRESETS[presetKey] || SCAM_PRESETS.fake_alt;
  const baseText = preset.getMessage();
  const fullText = impersonator
    ? `**Reported Impersonator:** \`${impersonator}\`\n\n${baseText}`
    : baseText;
  const eta = getEffectiveEta(responseEta);

  if (plain) {
    return { content: `${fullText}\n\nVerify via Email: ${MAILTO_LINK}` };
  }

  const embed = new EmbedBuilder()
    .setTitle(preset.title)
    .setDescription(fullText)
    .addFields(
      { name: "Official Email", value: `[${CONTACT_EMAIL}](${MAILTO_LINK})`, inline: true },
      { name: "Expected Reply", value: eta, inline: true }
    )
    .setTimestamp();

  applyTheme(embed, theme, preset.color, `${APP_NAME} • Official Security Warning`);

  return { embeds: [embed], components: [buildEmailActionRow()] };
}

export function buildCustomPresetPayload({
  title,
  message,
  plain = false,
  theme = null,
  responseEta = null,
}) {
  const eta = getEffectiveEta(responseEta);
  if (plain) {
    return { content: `${message}\n\nEmail: ${MAILTO_LINK}\nExpected Reply: ${eta}` };
  }

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(message)
    .addFields(
      { name: "Contact", value: CONTACT_NAME, inline: true },
      { name: "Email", value: `[${CONTACT_EMAIL}](${MAILTO_LINK})`, inline: true },
      { name: "Expected Reply", value: eta, inline: true }
    )
    .setTimestamp();

  applyTheme(embed, theme, 0x5865f2, `${APP_NAME} • Automated Response`);

  return { embeds: [embed], components: [buildEmailActionRow()] };
}

export function buildContactCardPayload(theme = null, responseEta = null) {
  const eta = getEffectiveEta(responseEta);
  const embed = new EmbedBuilder()
    .setTitle(`Contact ${CONTACT_NAME}`)
    .setDescription(
      `DMs are closed. Please reach out by email for all inquiries—messages are reviewed and answered as soon as possible.`
    )
    .addFields(
      { name: "Email", value: `[${CONTACT_EMAIL}](${MAILTO_LINK})`, inline: true },
      { name: "Mailto", value: `\`${MAILTO_LINK}\``, inline: true },
      { name: "Expected Reply", value: eta, inline: true }
    )
    .setTimestamp();

  applyTheme(embed, theme, 0x5865f2, APP_NAME);

  return { embeds: [embed], components: [buildEmailActionRow()] };
}

export function buildPanelPayload(settings, activePreset) {
  const presetLabel = PRESETS[activePreset]?.label || activePreset;
  const awayText = settings.awayUntil
    ? `<t:${Math.floor(new Date(settings.awayUntil).getTime() / 1000)}:R>`
    : "Off";

  const embed = new EmbedBuilder()
    .setColor(settings.theme?.color ?? 0x5865f2)
    .setTitle(`${APP_NAME} — Private Control Panel`)
    .setDescription("Use the buttons below to quickly switch presets or update settings.")
    .addFields(
      { name: "Active Default Preset", value: presetLabel, inline: true },
      { name: "Reply Format", value: settings.preferPlain ? "Plain Text" : "Embed Card", inline: true },
      { name: "Expected Reply", value: getEffectiveEta(settings.responseEta), inline: true },
      { name: "Away Timer", value: awayText, inline: true },
      { name: "Replies Sent", value: String(settings.repliesSent || 0), inline: true },
      { name: "Open To-Dos", value: String((settings.todos || []).filter((t) => !t.done).length), inline: true },
      { name: "Notes / Snippets", value: `${(settings.notes || []).length} / ${Object.keys(settings.snippets || {}).length}`, inline: true }
    )
    .setTimestamp();

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(PANEL_BUTTONS.PRESET_DEFAULT)
      .setLabel("Default")
      .setStyle(activePreset === "default" ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(PANEL_BUTTONS.PRESET_AWAY)
      .setLabel("Away")
      .setStyle(activePreset === "away" ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(PANEL_BUTTONS.PRESET_HOLIDAYS)
      .setLabel("Holidays")
      .setStyle(activePreset === "holidays" ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(PANEL_BUTTONS.TOGGLE_MODE)
      .setLabel(settings.preferPlain ? "Switch to Embed" : "Switch to Plain")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId(PANEL_BUTTONS.EDIT_REPLY)
      .setLabel("Edit Default Reply")
      .setStyle(ButtonStyle.Primary)
  );

  return { embeds: [embed], components: [row1] };
}
