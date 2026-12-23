import {
  ActionRowBuilder,
  EmbedBuilder,
  MessageFlags,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js";
import {
  APP_NAME,
  CONTACT_EMAIL,
  EMAIL_TEMPLATES,
  MAILTO_LINK,
  PRESETS,
} from "../config.js";
import { askGroq, askGroqDetailed, draftReplyWithGroq } from "../groq.js";
import { buildPanelPayload, sendClean } from "../replies.js";
import { getEffectivePreset, loadSettings, saveSettings } from "../storage.js";

export const SET_THEME_MODAL_ID = "set-theme-modal";
export const AI_DETAILED_MODAL_PREFIX = "ai-detailed-modal:";

const CITY_TIMEZONES = {
  nyc: "America/New_York",
  "new york": "America/New_York",
  est: "America/New_York",
  edt: "America/New_York",
  chicago: "America/Chicago",
  cst: "America/Chicago",
  denver: "America/Denver",
  mst: "America/Denver",
  la: "America/Los_Angeles",
  "los angeles": "America/Los_Angeles",
  pst: "America/Los_Angeles",
  pdt: "America/Los_Angeles",
  london: "Europe/London",
  uk: "Europe/London",
  gmt: "UTC",
  utc: "UTC",
  paris: "Europe/Paris",
  berlin: "Europe/Berlin",
  tokyo: "Asia/Tokyo",
  seoul: "Asia/Seoul",
  sydney: "Australia/Sydney",
  toronto: "America/Toronto",
  dubai: "Asia/Dubai",
};

const PRIORITY_BADGE = {
  high: "🔴 High",
  medium: "🟡 Medium",
  low: "🟢 Low",
};

export function parseDurationMs(raw) {
  const match = raw.trim().toLowerCase().match(/^(\d+)\s*(m|min|h|hr|d)$/);
  if (!match) return null;
  const value = Number(match[1]);
  const unit = match[2];
  if (unit.startsWith("m")) return value * 60_000;
  if (unit.startsWith("h")) return value * 3_600_000;
  if (unit === "d") return value * 86_400_000;
  return null;
}

export async function handleUserInfo(interaction) {
  const target = interaction.options.getUser("user") || interaction.user;
  const fetched = await target.fetch().catch(() => target);
  const createdTs = Math.floor(fetched.createdTimestamp / 1000);
  const flags = fetched.flags?.toArray() || [];

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(`User Inspector — ${fetched.username}`)
    .setThumbnail(fetched.displayAvatarURL({ size: 256 }))
    .addFields(
      { name: "Display Name", value: fetched.globalName || fetched.username, inline: true },
      { name: "User ID", value: `\`${fetched.id}\``, inline: true },
      { name: "Bot Account", value: fetched.bot ? "Yes" : "No", inline: true },
      { name: "Account Created", value: `<t:${createdTs}:F> (<t:${createdTs}:R>)` },
      { name: "Badges", value: flags.length ? flags.join(", ") : "None" }
    )
    .setFooter({ text: APP_NAME });

  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

export async function handleAvatar(interaction) {
  const target = interaction.options.getUser("user") || interaction.user;
  const url = target.displayAvatarURL({ size: 1024 });

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(`${target.username}'s Avatar`)
    .setImage(url)
    .setDescription(`[Open Full Size](${url})`)
    .setFooter({ text: APP_NAME });

  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

export async function handleTodoCommand(interaction) {
  const settings = loadSettings();
  const sub = interaction.options.getSubcommand();
  const todos = [...(settings.todos || [])];

  if (sub === "add") {
    const task = interaction.options.getString("task", true).trim();
    const priority = interaction.options.getString("priority") || "medium";
    todos.push({ task, priority, done: false, createdAt: new Date().toISOString() });
    saveSettings({ todos });
    await interaction.reply({
      content: `Added to-do #${todos.length} (${PRIORITY_BADGE[priority]}): "${task}"`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (sub === "done") {
    const num = interaction.options.getInteger("number", true);
    if (num < 1 || num > todos.length) {
      await interaction.reply({
        content: `Invalid task number. You have ${todos.length} task(s).`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    todos[num - 1].done = !todos[num - 1].done;
    saveSettings({ todos });
    await interaction.reply({
      content: `${todos[num - 1].done ? "✅ Marked done" : "↩️ Reopened"}: "${todos[num - 1].task}"`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (sub === "list") {
    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setTitle(`${APP_NAME} — To-Do List`)
      .setDescription(
        todos.length
          ? todos
              .map(
                (t, i) =>
                  `**${i + 1}.** ${t.done ? "✅ ~~" : "⬜ "}${t.task}${t.done ? "~~" : ""} (${PRIORITY_BADGE[t.priority] || t.priority})`
              )
              .join("\n")
          : "Your to-do list is empty! Use `/todo add` to create one."
      );
    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    return;
  }

  if (sub === "clear") {
    const clearAll = interaction.options.getBoolean("all") ?? false;
    const next = clearAll ? [] : todos.filter((t) => !t.done);
    saveSettings({ todos: next });
    await interaction.reply({
      content: clearAll ? "Cleared all to-dos." : "Cleared completed to-dos.",
      flags: MessageFlags.Ephemeral,
    });
  }
}

export async function handleTimeCommand(interaction) {
  const input = interaction.options.getString("zone", true).trim();
  const tz = CITY_TIMEZONES[input.toLowerCase()] || input;

  try {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }).format(now);

    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`Local Time — ${tz}`)
      .setDescription(`**${formatted}**`)
      .setFooter({ text: APP_NAME });

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
  } catch {
    await interaction.reply({
      content: `Unknown timezone \`${input}\`. Try a city like \`London\`, \`Tokyo\`, \`New York\`, or an IANA zone like \`America/New_York\`.`,
      flags: MessageFlags.Ephemeral,
    });
  }
}

export async function handleAwayMode(interaction) {
  const rawDuration = interaction.options.getString("duration", true).trim().toLowerCase();
  if (rawDuration === "off" || rawDuration === "cancel") {
    saveSettings({ activePreset: "default", awayUntil: null });
    await interaction.reply({
      content: "Away mode cancelled. Active default preset is back to **Closed DMs (Default)**.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const ms = parseDurationMs(rawDuration);
  if (!ms) {
    await interaction.reply({
      content: "Invalid duration. Use formats like `30m`, `2h`, `3d`, or `off`.",
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  const preset = interaction.options.getString("preset") || "away";
  const awayUntil = new Date(Date.now() + ms).toISOString();
  saveSettings({ activePreset: preset, awayUntil });

  const ts = Math.floor(new Date(awayUntil).getTime() / 1000);
  await interaction.reply({
    content: `Away mode enabled! Default \`/hey-there\` preset is now **${PRESETS[preset]?.label || preset}** and will auto-revert <t:${ts}:R>.`,
    flags: MessageFlags.Ephemeral,
  });
}

export async function handleEmailTemplate(interaction) {
  const topic = interaction.options.getString("topic", true);
  const tpl = EMAIL_TEMPLATES[topic] || EMAIL_TEMPLATES.general;
  const mailto = `${MAILTO_LINK}?subject=${encodeURIComponent(tpl.subject)}&body=${encodeURIComponent(tpl.body)}`;

  const embed = new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(`Email Template — ${tpl.label}`)
    .setDescription(
      `Click below to open a pre-filled email to **${CONTACT_EMAIL}**:\n\n**[Open Pre-Filled Email (${tpl.label})](${mailto})**`
    )
    .addFields({ name: "Subject", value: `\`${tpl.subject}\`` })
    .setFooter({ text: APP_NAME });

  await sendClean(interaction, { embeds: [embed] });
}

export async function handleSetThemeModal(interaction) {
  const settings = loadSettings();
  const modal = new ModalBuilder()
    .setCustomId(SET_THEME_MODAL_ID)
    .setTitle("Customize Embed Theme");

  const colorInput = new TextInputBuilder()
    .setCustomId("theme-color")
    .setLabel("Hex Color (e.g. #5865F2 or leave blank)")
    .setStyle(TextInputStyle.Short)
    .setMaxLength(7)
    .setRequired(false)
    .setValue(
      settings.theme?.color ? `#${settings.theme.color.toString(16).padStart(6, "0")}` : ""
    );

  const footerInput = new TextInputBuilder()
    .setCustomId("theme-footer")
    .setLabel("Custom Footer Text (leave blank for default)")
    .setStyle(TextInputStyle.Short)
    .setMaxLength(100)
    .setRequired(false)
    .setValue(settings.theme?.footer || "");

  const thumbInput = new TextInputBuilder()
    .setCustomId("theme-thumbnail")
    .setLabel("Thumbnail Image URL (https://... or blank)")
    .setStyle(TextInputStyle.Short)
    .setMaxLength(300)
    .setRequired(false)
    .setValue(settings.theme?.thumbnailUrl || "");

  modal.addComponents(
    new ActionRowBuilder().addComponents(colorInput),
    new ActionRowBuilder().addComponents(footerInput),
    new ActionRowBuilder().addComponents(thumbInput)
  );
  await interaction.showModal(modal);
}

export async function handlePanel(interaction) {
  const settings = loadSettings();
  const activePreset = getEffectivePreset(settings);
  await interaction.reply({
    ...buildPanelPayload(settings, activePreset),
    flags: MessageFlags.Ephemeral,
  });
}

export async function handleAiAsk(interaction) {
  const prompt = interaction.options.getString("prompt", true);

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const answer = await askGroq(prompt);
  const embed = new EmbedBuilder()
    .setColor(0xf55036)
    .setTitle(`${APP_NAME} • Groq AI`)
    .setDescription(answer.slice(0, 4000))
    .setFooter({ text: "Private • Powered by Groq AI" })
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });
}

export async function handleAiDetailedModal(interaction) {
  const style = interaction.options.getString("style") || "comprehensive";
  const modal = new ModalBuilder()
    .setCustomId(`${AI_DETAILED_MODAL_PREFIX}${style}`)
    .setTitle("Detailed Groq AI Prompt");

  const promptInput = new TextInputBuilder()
    .setCustomId("ai-detailed-prompt")
    .setLabel("Your Detailed Prompt")
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder("Write or paste your full, detailed prompt here...")
    .setMaxLength(4000)
    .setRequired(true);

  modal.addComponents(new ActionRowBuilder().addComponents(promptInput));
  await interaction.showModal(modal);
}

export async function handleAiDetailedSubmit(interaction) {
  const style = interaction.customId.slice(AI_DETAILED_MODAL_PREFIX.length) || "comprehensive";
  const prompt = interaction.fields.getTextInputValue("ai-detailed-prompt").trim();

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const answer = await askGroqDetailed(prompt, style);
  const firstChunk = answer.slice(0, 4000);
  const embed = new EmbedBuilder()
    .setColor(0xf55036)
    .setTitle(`${APP_NAME} • Detailed Groq AI (${style})`)
    .setDescription(firstChunk)
    .setFooter({ text: "Private • Powered by Groq AI" })
    .setTimestamp();

  await interaction.editReply({ embeds: [embed] });

  if (answer.length > 4000) {
    const rest = answer.slice(4000, 7900);
    await interaction.followUp({
      embeds: [
        new EmbedBuilder()
          .setColor(0xf55036)
          .setDescription(rest)
          .setFooter({ text: "Private • Continued" }),
      ],
      flags: MessageFlags.Ephemeral,
    });
  }
}

export async function handleAiDraft(interaction, incomingOverride = null) {
  const message = incomingOverride ?? interaction.options.getString("message", true);
  const tone = incomingOverride ? "professional" : interaction.options.getString("tone") || "professional";

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const draft = await draftReplyWithGroq(message, tone);
  const embed = new EmbedBuilder()
    .setColor(0xf55036)
    .setTitle(`AI Draft Reply (${tone})`)
    .setDescription(draft.slice(0, 4000))
    .setFooter({ text: "Private draft powered by Groq AI — copy & paste if you like it" });

  await interaction.editReply({ embeds: [embed] });
}
