import {
  ActionRowBuilder,
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  MessageFlags,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} from "discord.js";
import {
  APP_NAME,
  CONTACT_EMAIL,
  CONTACT_NAME,
  DEFAULT_AUTO_REPLY,
  MAILTO_LINK,
  PRESETS,
  getConfig,
} from "./config.js";
import {
  AI_DETAILED_MODAL_PREFIX,
  SET_THEME_MODAL_ID,
  handleAiAsk,
  handleAiDetailedModal,
  handleAiDetailedSubmit,
  handleAiDraft,
  handleAvatar,
  handleAwayMode,
  handleEmailTemplate,
  handlePanel,
  handleSetThemeModal,
  handleTimeCommand,
  handleTodoCommand,
  handleUserInfo,
} from "./handlers/features.js";
import { deployCommands } from "./deploy-commands.js";
import {
  EMAIL_BUTTON_ID,
  PANEL_BUTTONS,
  buildAutoReplyPayload,
  buildContactCardPayload,
  buildCustomPresetPayload,
  buildEmailActionRow,
  buildPanelPayload,
  buildScamPresetPayload,
  sendClean,
} from "./replies.js";
import {
  getEffectivePreset,
  loadSettings,
  recordReplySent,
  saveSettings,
} from "./storage.js";

const { token, ownerId } = getConfig();

const MODALS = {
  SET_REPLY: "set-reply-modal",
  ADD_PRESET: "add-preset-modal",
  ADD_SNIPPET: "add-snippet-modal",
};

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

function isOwner(userId) {
  return !ownerId || userId === ownerId;
}

function formatUptime(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

function normalizeKey(raw) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function replyOwnerOnly(interaction) {
  await interaction.reply({
    content: `This is a private **${APP_NAME}** command. Only the owner can use it.`,
    flags: MessageFlags.Ephemeral,
  });
}

async function openSetReplyModal(interaction, settings) {
  const modal = new ModalBuilder()
    .setCustomId(MODALS.SET_REPLY)
    .setTitle("Edit Default Auto-Reply");

  const input = new TextInputBuilder()
    .setCustomId("custom-reply-input")
    .setLabel("Auto-Reply Message")
    .setStyle(TextInputStyle.Paragraph)
    .setMaxLength(2000)
    .setRequired(true)
    .setValue(settings.customReply || DEFAULT_AUTO_REPLY);

  modal.addComponents(new ActionRowBuilder().addComponents(input));
  await interaction.showModal(modal);
}

async function handleAutocomplete(interaction) {
  if (!isOwner(interaction.user.id)) {
    await interaction.respond([]);
    return;
  }

  const settings = loadSettings();
  const focused = interaction.options.getFocused().toLowerCase();

  let sourceKeys = [];
  if (interaction.commandName === "use-preset" || interaction.commandName === "delete-preset") {
    sourceKeys = Object.keys(settings.customPresets || {});
  } else if (interaction.commandName === "snippet") {
    sourceKeys = Object.keys(settings.snippets || {});
  }

  const filtered = sourceKeys
    .filter((k) => k.toLowerCase().includes(focused))
    .slice(0, 25)
    .map((k) => ({ name: k, value: k }));

  await interaction.respond(filtered);
}

async function handleSnippetCommand(interaction, settings) {
  const sub = interaction.options.getSubcommand();
  const snippets = { ...(settings.snippets || {}) };

  if (sub === "add") {
    const modal = new ModalBuilder()
      .setCustomId(MODALS.ADD_SNIPPET)
      .setTitle("Create Personal Snippet");

    const nameInput = new TextInputBuilder()
      .setCustomId("snippet-name")
      .setLabel("Snippet Name (e.g. portfolio, bio)")
      .setStyle(TextInputStyle.Short)
      .setMaxLength(40)
      .setRequired(true);

    const contentInput = new TextInputBuilder()
      .setCustomId("snippet-content")
      .setLabel("Snippet Text")
      .setStyle(TextInputStyle.Paragraph)
      .setMaxLength(1800)
      .setRequired(true);

    modal.addComponents(
      new ActionRowBuilder().addComponents(nameInput),
      new ActionRowBuilder().addComponents(contentInput)
    );
    await interaction.showModal(modal);
    return;
  }

  if (sub === "list") {
    const keys = Object.keys(snippets);
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setTitle(`${APP_NAME} — Saved Snippets`)
      .setDescription(
        keys.length
          ? keys.map((k) => `• \`${k}\` — ${snippets[k].slice(0, 60)}${snippets[k].length > 60 ? "…" : ""}`).join("\n")
          : "No snippets saved yet. Use `/snippet add` to create one."
      );

    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    return;
  }

  const name = normalizeKey(interaction.options.getString("name", true));

  if (sub === "send") {
    if (!snippets[name]) {
      await interaction.reply({
        content: `Snippet \`${name}\` not found. Use \`/snippet list\` to see saved snippets.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    await sendClean(interaction, { content: snippets[name] });
    return;
  }

  if (sub === "delete") {
    if (!snippets[name]) {
      await interaction.reply({ content: `Snippet \`${name}\` not found.`, flags: MessageFlags.Ephemeral });
      return;
    }
    delete snippets[name];
    saveSettings({ snippets });
    await interaction.reply({ content: `Deleted snippet \`${name}\`.`, flags: MessageFlags.Ephemeral });
  }
}

async function handleNoteCommand(interaction, settings) {
  const sub = interaction.options.getSubcommand();
  const notes = [...(settings.notes || [])];

  if (sub === "add") {
    const text = interaction.options.getString("text", true).trim();
    notes.push({ text, createdAt: new Date().toISOString() });
    saveSettings({ notes });
    await interaction.reply({ content: `Saved note #${notes.length}: "${text}"`, flags: MessageFlags.Ephemeral });
    return;
  }

  if (sub === "list") {
    const embed = new EmbedBuilder()
      .setColor(0x57f287)
      .setTitle(`${APP_NAME} — Private Notes`)
      .setDescription(
        notes.length
          ? notes
              .map(
                (n, idx) =>
                  `**${idx + 1}.** ${n.text} (<t:${Math.floor(new Date(n.createdAt).getTime() / 1000)}:R>)`
              )
              .join("\n")
          : "No notes saved. Use `/note add` to save one."
      );
    await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    return;
  }

  if (sub === "remove") {
    const number = interaction.options.getInteger("number", true);
    if (number < 1 || number > notes.length) {
      await interaction.reply({
        content: `Invalid note number. You currently have ${notes.length} note(s).`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }
    const [removed] = notes.splice(number - 1, 1);
    saveSettings({ notes });
    await interaction.reply({ content: `Removed note #${number}: "${removed.text}"`, flags: MessageFlags.Ephemeral });
    return;
  }

  if (sub === "clear") {
    saveSettings({ notes: [] });
    await interaction.reply({ content: "Cleared all saved notes.", flags: MessageFlags.Ephemeral });
  }
}

async function handleSlashCommand(interaction) {
  if (!isOwner(interaction.user.id)) {
    await replyOwnerOnly(interaction);
    return;
  }

  const settings = loadSettings();
  const activePreset = getEffectivePreset(settings);

  switch (interaction.commandName) {
    case "hey-there": {
      const presetKey = interaction.options.getString("preset") ?? activePreset;
      const lang = interaction.options.getString("lang") ?? "en";
      const note = interaction.options.getString("note");
      const plain = interaction.options.getBoolean("plain") ?? settings.preferPlain;

      await sendClean(
        interaction,
        buildAutoReplyPayload({
          presetKey,
          customDefault: settings.customReply,
          note,
          plain,
          lang,
          theme: settings.theme,
          responseEta: settings.responseEta,
        })
      );
      recordReplySent();
      return;
    }

    case "contact": {
      const etaOverride = interaction.options.getString("eta");
      await sendClean(
        interaction,
        buildContactCardPayload(settings.theme, etaOverride ?? settings.responseEta)
      );
      return;
    }

    case "email":
      await sendClean(interaction, {
        content: `Please send all inquiries to **${CONTACT_NAME}** via email:\n**${CONTACT_EMAIL}** (<${MAILTO_LINK}>)`,
        components: [buildEmailActionRow()],
      });
      return;

    case "email-template":
      await handleEmailTemplate(interaction);
      return;

    case "remind-email": {
      const embed = new EmbedBuilder()
        .setColor(0xfee75c)
        .setTitle("Friendly Reminder — Email Only")
        .setDescription(
          `Just a quick reminder that Discord DMs are not monitored and replies here won't be received.\n\nPlease email **[${CONTACT_EMAIL}](${MAILTO_LINK})** so your message isn't missed!`
        )
        .setFooter({ text: APP_NAME });

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      recordReplySent();
      return;
    }

    case "eta": {
      const timeframe = interaction.options.getString("timeframe", true);
      const embed = new EmbedBuilder()
        .setColor(0x57f287)
        .setTitle("Expected Response Time")
        .setDescription(
          `Thank you for your message! Please send your inquiry to **[${CONTACT_EMAIL}](${MAILTO_LINK})**.\n\n**Estimated email response:** ${timeframe}`
        )
        .setFooter({ text: APP_NAME });

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      return;
    }

    case "dnd": {
      const reason = interaction.options.getString("reason");
      const until = interaction.options.getString("until");
      const lines = ["I am currently **unavailable (Do Not Disturb)** and not checking Discord DMs."];
      if (reason) lines.push(`**Reason:** ${reason}`);
      if (until) lines.push(`**Expected Return:** ${until}`);
      lines.push(`\nFor all inquiries, please email **[${CONTACT_EMAIL}](${MAILTO_LINK})**.`);

      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle("Do Not Disturb — Unavailable")
        .setDescription(lines.join("\n"))
        .setFooter({ text: APP_NAME });

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      recordReplySent();
      return;
    }

    case "away-mode":
      await handleAwayMode(interaction);
      return;

    case "hours": {
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle("Contact & Response Policy")
        .setDescription(
          `Discord DMs are closed. All messages and inquiries are handled via email at **[${CONTACT_EMAIL}](${MAILTO_LINK})**.\n\nEmails are reviewed regularly and answered as soon as possible.`
        )
        .addFields(
          { name: "Primary Contact", value: `[${CONTACT_EMAIL}](${MAILTO_LINK})`, inline: true },
          { name: "Discord DMs", value: "Closed / Unmonitored", inline: true }
        )
        .setFooter({ text: APP_NAME });

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      return;
    }

    case "faq": {
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle("Frequently Asked Questions")
        .addFields(
          { name: "Why are DMs closed?", value: "To keep all messages organized in one place, Discord DMs are not monitored." },
          { name: "How do I reach Jordan Daniels?", value: `Send an email to **[${CONTACT_EMAIL}](${MAILTO_LINK})**.` },
          { name: "When will I get a reply?", value: "Your email will be reviewed and answered as soon as possible." }
        )
        .setFooter({ text: APP_NAME });

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      return;
    }

    case "decline": {
      const reason = interaction.options.getString("reason");
      const base = "Thank you for reaching out and thinking of me. Unfortunately, I have to decline this request at this time.";
      const desc = reason
        ? `${base}\n\n**Reason:** ${reason}\n\nFor any future inquiries, please email **[${CONTACT_EMAIL}](${MAILTO_LINK})**.`
        : `${base}\n\nFor any future inquiries, please email **[${CONTACT_EMAIL}](${MAILTO_LINK})**.`;

      const embed = new EmbedBuilder()
        .setColor(0x99aab5)
        .setTitle("Thank You for Reaching Out")
        .setDescription(desc)
        .setFooter({ text: APP_NAME });

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      recordReplySent();
      return;
    }

    case "collab": {
      const embed = new EmbedBuilder()
        .setColor(0xeb459e)
        .setTitle("Sponsorships & Collaborations")
        .setDescription(
          `Thanks for your interest in working together! All collaboration, sponsorship, and partnership proposals must be sent by email.\n\nPlease email **[${CONTACT_EMAIL}](${MAILTO_LINK})** with:\n• Project / Brand overview\n• Timeline & deliverables\n• Budget or compensation details`
        )
        .setFooter({ text: APP_NAME });

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      recordReplySent();
      return;
    }

    case "urgent": {
      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle("Urgent Inquiries Only")
        .setDescription(
          `Discord DMs are not checked. If this matter is time-sensitive or urgent, please email **[${CONTACT_EMAIL}](${MAILTO_LINK})** with **"URGENT"** in the subject line so it can be prioritized.`
        )
        .setFooter({ text: APP_NAME });

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      recordReplySent();
      return;
    }

    case "scam-warn": {
      const impersonator = interaction.options.getString("impersonator")?.trim();
      const warningIntro = impersonator
        ? `⚠️ **ACTIVE IMPERSONATION ALERT:** An account (\`${impersonator}\`) is impersonating **${CONTACT_NAME}**. Do **not** trust messages, offers, or links from this account.`
        : `⚠️ **OFFICIAL SECURITY & IMPERSONATION NOTICE:** Please be cautious of fake accounts or alt profiles claiming to be **${CONTACT_NAME}** on Discord.`;

      const embed = new EmbedBuilder()
        .setColor(0xed4245)
        .setTitle("Official Scam & Impersonation Warning")
        .setDescription(
          `${warningIntro}\n\n**${CONTACT_NAME}** does **not** conduct business, handle payments, run giveaways, or verify accounts through random Discord DMs.`
        )
        .addFields(
          {
            name: "1. Official Verification Channel",
            value: `All legitimate business, sponsorships, support, and personal inquiries are handled **exclusively** via email at **[${CONTACT_EMAIL}](${MAILTO_LINK})**. If it didn't come from that email, treat it as unverified.`,
          },
          {
            name: "2. Common Impersonation Red Flags",
            value: [
              "• Accounts with similar usernames, display names, or copied avatars",
              "• Requests for money, crypto, gift cards, or paid promotions over DM",
              "• Urgent pressure tactics, fake giveaways, or suspicious external links",
              "• Asking for your Discord password, 2FA codes, or account tokens",
            ].join("\n"),
          },
          {
            name: "3. What To Do If Contacted",
            value: [
              "• **Do not** reply, send funds, or click any links",
              "• **Block and report** the impersonator directly to Discord",
              `• **Verify first** by emailing **[${CONTACT_EMAIL}](${MAILTO_LINK})**`,
            ].join("\n"),
          }
        )
        .setFooter({ text: `${APP_NAME} • Official Security Notice` })
        .setTimestamp();

      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      return;
    }

    case "scam-preset": {
      const presetKey = interaction.options.getString("type", true);
      const impersonator = interaction.options.getString("impersonator")?.trim() || null;
      const plain = interaction.options.getBoolean("plain") ?? settings.preferPlain;

      await sendClean(
        interaction,
        buildScamPresetPayload({
          presetKey,
          impersonator,
          plain,
          theme: settings.theme,
          responseEta: settings.responseEta,
        })
      );
      recordReplySent();
      return;
    }

    case "custom": {
      const message = interaction.options.getString("message", true);
      const plain = interaction.options.getBoolean("plain") ?? settings.preferPlain;

      if (plain) {
        await sendClean(interaction, { content: `[Automated Message]\n${message}\n\nEmail: ${MAILTO_LINK}` });
      } else {
        const embed = new EmbedBuilder()
          .setColor(settings.theme?.color ?? 0x5865f2)
          .setTitle("Automated Message")
          .setDescription(message)
          .addFields({ name: "Email", value: `[${CONTACT_EMAIL}](${MAILTO_LINK})`, inline: true })
          .setFooter({ text: settings.theme?.footer || APP_NAME })
          .setTimestamp();

        await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      }
      recordReplySent();
      return;
    }

    case "add-preset": {
      const modal = new ModalBuilder().setCustomId(MODALS.ADD_PRESET).setTitle("Create Custom Auto-Reply Preset");
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("preset-key").setLabel("Preset Name (e.g. podcast, support)").setStyle(TextInputStyle.Short).setMaxLength(32).setRequired(true)
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("preset-title").setLabel("Embed Title").setStyle(TextInputStyle.Short).setMaxLength(100).setRequired(true)
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("preset-message").setLabel("Reply Message").setStyle(TextInputStyle.Paragraph).setMaxLength(1800).setRequired(true)
        )
      );
      await interaction.showModal(modal);
      return;
    }

    case "use-preset": {
      const key = normalizeKey(interaction.options.getString("name", true));
      const plain = interaction.options.getBoolean("plain") ?? settings.preferPlain;
      const customPreset = settings.customPresets?.[key];
      if (!customPreset) {
        await interaction.reply({ content: `Custom preset \`${key}\` not found. Use \`/presets\` to see saved presets.`, flags: MessageFlags.Ephemeral });
        return;
      }
      await sendClean(interaction, buildCustomPresetPayload({ title: customPreset.title, message: customPreset.message, plain, theme: settings.theme, responseEta: settings.responseEta }));
      recordReplySent();
      return;
    }

    case "delete-preset": {
      const key = normalizeKey(interaction.options.getString("name", true));
      const customPresets = { ...(settings.customPresets || {}) };
      if (!customPresets[key]) {
        await interaction.reply({ content: `Custom preset \`${key}\` not found.`, flags: MessageFlags.Ephemeral });
        return;
      }
      delete customPresets[key];
      saveSettings({ customPresets });
      await interaction.reply({ content: `Deleted custom preset \`${key}\`.`, flags: MessageFlags.Ephemeral });
      return;
    }

    case "preview": {
      const presetKey = interaction.options.getString("preset") ?? activePreset;
      const plain = interaction.options.getBoolean("plain") ?? settings.preferPlain;
      await interaction.reply({
        ...buildAutoReplyPayload({ presetKey, customDefault: settings.customReply, plain, theme: settings.theme, responseEta: settings.responseEta }),
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    case "presets": {
      const builtInList = Object.entries(PRESETS).map(([key, p]) => `• **${p.label}** (\`${key}\`)`).join("\n");
      const customEntries = Object.entries(settings.customPresets || {});
      const customList = customEntries.length
        ? customEntries.map(([key, p]) => `• **${p.title}** (\`${key}\`)`).join("\n")
        : "_None yet — use `/add-preset` to create one._";

      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`${APP_NAME} — Presets`)
        .addFields({ name: "Built-in Presets (/hey-there)", value: builtInList }, { name: "Custom Presets (/use-preset)", value: customList });

      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      return;
    }

    case "snippet":
      await handleSnippetCommand(interaction, settings);
      return;

    case "note":
      await handleNoteCommand(interaction, settings);
      return;

    case "todo":
      await handleTodoCommand(interaction);
      return;

    case "userinfo":
      await handleUserInfo(interaction);
      return;

    case "avatar":
      await handleAvatar(interaction);
      return;

    case "time":
      await handleTimeCommand(interaction);
      return;

    case "ai-ask":
      await handleAiAsk(interaction);
      return;

    case "ai-detailed":
      await handleAiDetailedModal(interaction);
      return;

    case "ai-draft":
      await handleAiDraft(interaction);
      return;

    case "panel":
      await handlePanel(interaction);
      return;

    case "set-eta": {
      const timeframe = interaction.options.getString("timeframe", true).trim();
      const reset = timeframe.toLowerCase() === "reset";
      saveSettings({ responseEta: reset ? null : timeframe });
      await interaction.reply({
        content: reset
          ? "Reset expected reply timeframe back to the `.env` default (`EMAIL_ETA`)."
          : `Updated expected reply timeframe on all email & auto-reply cards to: **${timeframe}**`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    case "set-theme":
      await handleSetThemeModal(interaction);
      return;

    case "set-reply":
      await openSetReplyModal(interaction, settings);
      return;

    case "reset-reply":
      saveSettings({ customReply: null });
      await interaction.reply({ content: "Default auto-reply has been reset to the original message.", flags: MessageFlags.Ephemeral });
      return;

    case "toggle-mode": {
      const nextPlain = !settings.preferPlain;
      saveSettings({ preferPlain: nextPlain });
      await interaction.reply({
        content: `Default \`/hey-there\` format is now **${nextPlain ? "Plain Text" : "Embed Card"}**.`,
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    case "status":
    case "stats": {
      const embed = new EmbedBuilder()
        .setColor(0x57f287)
        .setTitle(interaction.commandName === "stats" ? `${APP_NAME} — Statistics` : `${APP_NAME} — Status`)
        .addFields(
          { name: "Uptime", value: formatUptime(client.uptime ?? 0), inline: true },
          { name: "WebSocket Ping", value: `${client.ws.ping}ms`, inline: true },
          { name: "Replies Sent", value: String(settings.repliesSent || 0), inline: true },
          { name: "Active Preset", value: PRESETS[activePreset]?.label || activePreset, inline: true },
          { name: "Default Mode", value: settings.preferPlain ? "Plain Text" : "Embed Card", inline: true },
          { name: "To-Dos / Notes", value: `${(settings.todos || []).filter((t) => !t.done).length} open / ${(settings.notes || []).length} notes`, inline: true }
        );
      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
      return;
    }

    case "ping":
      await interaction.reply({ content: `Pong! WebSocket latency: **${client.ws.ping}ms**`, flags: MessageFlags.Ephemeral });
      return;

    case "help": {
      const embed = new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(`${APP_NAME} — Command Guide`)
        .addFields(
          {
            name: "Auto-Reply & Templates",
            value: "`/hey-there` • `/contact` • `/email` • `/email-template` • `/remind-email` • `/eta` • `/dnd` • `/away-mode` • `/hours` • `/faq` • `/decline` • `/collab` • `/urgent` • `/scam-warn` • `/custom`",
          },
          {
            name: "Groq AI & Inspector",
            value: "`/ai-ask` • `/ai-detailed` • `/ai-draft` • `/userinfo` • `/avatar` • `/time`",
          },
          {
            name: "Presets, Snippets, Notes & To-Dos",
            value: "`/add-preset` • `/use-preset` • `/delete-preset` • `/presets` • `/snippet` • `/note` • `/todo`",
          },
          {
            name: "Control Panel & Settings",
            value: "`/panel` • `/set-theme` • `/set-reply` • `/reset-reply` • `/toggle-mode` • `/preview` • `/status` • `/stats` • `/ping`",
          }
        );
      await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
    }
  }
}

async function handleButton(interaction) {
  if (interaction.customId === EMAIL_BUTTON_ID) {
    await interaction.reply({
      content: `Email **${CONTACT_NAME}** directly at:\n**${CONTACT_EMAIL}**\n<${MAILTO_LINK}>`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  if (!Object.values(PANEL_BUTTONS).includes(interaction.customId)) return;
  if (!isOwner(interaction.user.id)) {
    await replyOwnerOnly(interaction);
    return;
  }

  let settings = loadSettings();

  if (interaction.customId === PANEL_BUTTONS.EDIT_REPLY) {
    await openSetReplyModal(interaction, settings);
    return;
  }

  if (interaction.customId === PANEL_BUTTONS.PRESET_DEFAULT) {
    settings = saveSettings({ activePreset: "default", awayUntil: null });
  } else if (interaction.customId === PANEL_BUTTONS.PRESET_AWAY) {
    settings = saveSettings({ activePreset: "away", awayUntil: null });
  } else if (interaction.customId === PANEL_BUTTONS.PRESET_HOLIDAYS) {
    settings = saveSettings({ activePreset: "holidays", awayUntil: null });
  } else if (interaction.customId === PANEL_BUTTONS.TOGGLE_MODE) {
    settings = saveSettings({ preferPlain: !settings.preferPlain });
  }

  await interaction.update(buildPanelPayload(settings, getEffectivePreset(settings)));
}

async function handleContextMenu(interaction) {
  if (!isOwner(interaction.user.id)) {
    await replyOwnerOnly(interaction);
    return;
  }

  const settings = loadSettings();
  const activePreset = getEffectivePreset(settings);
  const targetMsg = interaction.targetMessage;

  switch (interaction.commandName) {
    case "Send Auto-Reply":
      await sendClean(
        interaction,
        buildAutoReplyPayload({
          presetKey: activePreset,
          customDefault: settings.customReply,
          plain: settings.preferPlain,
          theme: settings.theme,
          responseEta: settings.responseEta,
        })
      );
      recordReplySent();
      return;

    case "Send Contact Card":
      await sendClean(interaction, buildContactCardPayload(settings.theme, settings.responseEta));
      return;

    case "Send Remind-Email": {
      const embed = new EmbedBuilder()
        .setColor(0xfee75c)
        .setTitle("Friendly Reminder — Email Only")
        .setDescription(
          `Just a quick reminder that Discord DMs are not monitored.\n\nPlease email **[${CONTACT_EMAIL}](${MAILTO_LINK})** so your message isn't missed!`
        )
        .setFooter({ text: APP_NAME });
      await sendClean(interaction, { embeds: [embed], components: [buildEmailActionRow()] });
      recordReplySent();
      return;
    }

    case "Save Message to Notes": {
      const content = targetMsg.content?.trim() || "[Attachment / Embed message]";
      const author = targetMsg.author?.username || "Unknown";
      const notes = [...(settings.notes || []), { text: `[${author}] ${content.slice(0, 400)}`, createdAt: new Date().toISOString() }];
      saveSettings({ notes });
      await interaction.reply({ content: `Saved message from **${author}** as note #${notes.length}.`, flags: MessageFlags.Ephemeral });
      return;
    }

    case "AI Draft Reply": {
      const content = targetMsg.content?.trim();
      if (!content) {
        await interaction.reply({ content: "That message has no text to draft a reply from.", flags: MessageFlags.Ephemeral });
        return;
      }
      await handleAiDraft(interaction, content);
    }
  }
}

async function handleModalSubmit(interaction) {
  if (!isOwner(interaction.user.id)) {
    await replyOwnerOnly(interaction);
    return;
  }

  const settings = loadSettings();

  if (interaction.customId === MODALS.SET_REPLY) {
    const newReply = interaction.fields.getTextInputValue("custom-reply-input").trim();
    saveSettings({ customReply: newReply });
    await interaction.reply({ content: "Updated the default auto-reply message! Use `/preview` to check it.", flags: MessageFlags.Ephemeral });
    return;
  }

  if (interaction.customId === MODALS.ADD_PRESET) {
    const key = normalizeKey(interaction.fields.getTextInputValue("preset-key"));
    const title = interaction.fields.getTextInputValue("preset-title").trim();
    const message = interaction.fields.getTextInputValue("preset-message").trim();
    if (!key) {
      await interaction.reply({ content: "Preset name must contain letters or numbers.", flags: MessageFlags.Ephemeral });
      return;
    }
    const customPresets = { ...(settings.customPresets || {}), [key]: { title, message } };
    saveSettings({ customPresets });
    await interaction.reply({ content: `Saved custom preset \`${key}\`! Send it anytime with \`/use-preset name:${key}\`.`, flags: MessageFlags.Ephemeral });
    return;
  }

  if (interaction.customId === MODALS.ADD_SNIPPET) {
    const name = normalizeKey(interaction.fields.getTextInputValue("snippet-name"));
    const content = interaction.fields.getTextInputValue("snippet-content").trim();
    if (!name) {
      await interaction.reply({ content: "Snippet name must contain letters or numbers.", flags: MessageFlags.Ephemeral });
      return;
    }
    const snippets = { ...(settings.snippets || {}), [name]: content };
    saveSettings({ snippets });
    await interaction.reply({ content: `Saved snippet \`${name}\`! Send it anytime with \`/snippet send name:${name}\`.`, flags: MessageFlags.Ephemeral });
    return;
  }

  if (interaction.customId.startsWith(AI_DETAILED_MODAL_PREFIX)) {
    await handleAiDetailedSubmit(interaction);
    return;
  }

  if (interaction.customId === SET_THEME_MODAL_ID) {
    const rawColor = interaction.fields.getTextInputValue("theme-color").trim().replace(/^#/, "");
    const footer = interaction.fields.getTextInputValue("theme-footer").trim() || null;
    const thumbnailUrl = interaction.fields.getTextInputValue("theme-thumbnail").trim() || null;

    let color = null;
    if (rawColor) {
      if (!/^[0-9a-fA-F]{6}$/.test(rawColor)) {
        await interaction.reply({ content: "Invalid hex color. Use 6 hex digits like `#5865F2`.", flags: MessageFlags.Ephemeral });
        return;
      }
      color = parseInt(rawColor, 16);
    }

    if (thumbnailUrl && !/^https?:\/\//i.test(thumbnailUrl)) {
      await interaction.reply({ content: "Thumbnail URL must start with `http://` or `https://`.", flags: MessageFlags.Ephemeral });
      return;
    }

    saveSettings({ theme: { color, footer, thumbnailUrl } });
    await interaction.reply({ content: "Updated embed theme! Use `/preview` to see it.", flags: MessageFlags.Ephemeral });
  }
}

client.once(Events.ClientReady, (readyClient) => {
  console.log(`${APP_NAME} logged in as ${readyClient.user.tag}`);
  if (!ownerId) {
    console.warn("Warning: OWNER_ID is not set in .env — set it to lock all commands to yourself.");
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  try {
    if (interaction.isAutocomplete()) {
      await handleAutocomplete(interaction);
    } else if (interaction.isChatInputCommand()) {
      await handleSlashCommand(interaction);
    } else if (interaction.isButton()) {
      await handleButton(interaction);
    } else if (interaction.isMessageContextMenuCommand()) {
      await handleContextMenu(interaction);
    } else if (interaction.isModalSubmit()) {
      await handleModalSubmit(interaction);
    }
  } catch (err) {
    console.error("Interaction error:", err);
    const errorPayload = {
      content: `Something went wrong: ${err.message || "Unknown error"}`,
      flags: MessageFlags.Ephemeral,
    };

    if (interaction.replied || interaction.deferred) {
      await interaction.editReply(errorPayload).catch(() => interaction.followUp(errorPayload).catch(() => {}));
    } else {
      await interaction.reply(errorPayload).catch(() => {});
    }
  }
});

async function start() {
  if (process.env.SKIP_DEPLOY !== "true") {
    await deployCommands();
  }
  await client.login(token);
}

start().catch((err) => {
  console.error("Startup error:", err);
  process.exit(1);
});
