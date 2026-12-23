import {
  ApplicationCommandType,
  ApplicationIntegrationType,
  ContextMenuCommandBuilder,
  InteractionContextType,
  SlashCommandBuilder,
} from "discord.js";
import { EMAIL_TEMPLATES, LANGUAGES, PRESETS, SCAM_PRESETS } from "./config.js";

const ALL_CONTEXTS = [
  InteractionContextType.Guild,
  InteractionContextType.BotDM,
  InteractionContextType.PrivateChannel,
];

const USER_AND_GUILD_INSTALL = [
  ApplicationIntegrationType.GuildInstall,
  ApplicationIntegrationType.UserInstall,
];

const PRESET_CHOICES = Object.entries(PRESETS).map(([value, preset]) => ({
  name: preset.label,
  value,
}));

const SCAM_PRESET_CHOICES = Object.entries(SCAM_PRESETS).map(([value, preset]) => ({
  name: preset.label,
  value,
}));

const LANGUAGE_CHOICES = Object.entries(LANGUAGES).map(([value, lang]) => ({
  name: lang.label,
  value,
}));

const EMAIL_TEMPLATE_CHOICES = Object.entries(EMAIL_TEMPLATES).map(([value, tpl]) => ({
  name: tpl.label,
  value,
}));

function withUserInstall(builder) {
  return builder
    .setIntegrationTypes(...USER_AND_GUILD_INSTALL)
    .setContexts(...ALL_CONTEXTS);
}

export const commands = [
  withUserInstall(
    new SlashCommandBuilder()
      .setName("hey-there")
      .setDescription("Send the auto-reply in this DM")
      .addStringOption((option) =>
        option
          .setName("preset")
          .setDescription("Choose which built-in preset to send")
          .setRequired(false)
          .addChoices(...PRESET_CHOICES)
      )
      .addStringOption((option) =>
        option
          .setName("lang")
          .setDescription("Language for the closed-DM message")
          .setRequired(false)
          .addChoices(...LANGUAGE_CHOICES)
      )
      .addStringOption((option) =>
        option
          .setName("note")
          .setDescription("Optional short note to append at the bottom")
          .setRequired(false)
          .setMaxLength(300)
      )
      .addBooleanOption((option) =>
        option
          .setName("plain")
          .setDescription("Send as plain text instead of an embed card")
          .setRequired(false)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("contact")
      .setDescription("Send Jordan Daniels' email contact card")
      .addStringOption((option) =>
        option
          .setName("eta")
          .setDescription("Optional override for when they can expect a reply (e.g. Within 24h)")
          .setRequired(false)
          .setMaxLength(100)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("email")
      .setDescription("Send a direct email-only notice with mailto link")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("email-template")
      .setDescription("Generate a pre-filled mailto link for a specific inquiry topic")
      .addStringOption((option) =>
        option
          .setName("topic")
          .setDescription("Inquiry topic")
          .setRequired(true)
          .addChoices(...EMAIL_TEMPLATE_CHOICES)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("remind-email")
      .setDescription("Send a polite reminder that DMs are not checked—email instead")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("eta")
      .setDescription("Tell someone when to expect an email response")
      .addStringOption((option) =>
        option
          .setName("timeframe")
          .setDescription("e.g. 24 hours, 2-3 business days, after the holidays")
          .setRequired(true)
          .setMaxLength(120)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("dnd")
      .setDescription("Send a Do Not Disturb / Unavailable notice directing to email")
      .addStringOption((option) =>
        option
          .setName("reason")
          .setDescription("Optional reason (e.g. traveling, in meetings, holiday break)")
          .setRequired(false)
          .setMaxLength(150)
      )
      .addStringOption((option) =>
        option
          .setName("until")
          .setDescription("Optional return date/time (e.g. Jan 2)")
          .setRequired(false)
          .setMaxLength(80)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("away-mode")
      .setDescription("Temporarily switch your default auto-reply preset and auto-revert later")
      .addStringOption((option) =>
        option
          .setName("duration")
          .setDescription("Duration (e.g. 2h, 30m, 3d, or 'off' to cancel)")
          .setRequired(true)
          .setMaxLength(20)
      )
      .addStringOption((option) =>
        option
          .setName("preset")
          .setDescription("Preset to activate while away (default: away)")
          .setRequired(false)
          .addChoices(
            { name: "Away / Busy", value: "away" },
            { name: "Holiday Season (General)", value: "holidays" },
            { name: "Christmas", value: "christmas" },
            { name: "New Year", value: "new_year" },
            { name: "Thanksgiving", value: "thanksgiving" }
          )
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("hours")
      .setDescription("Share response hours and email contact policy")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("faq")
      .setDescription("Send a quick FAQ explaining why DMs are closed and how to reach Jordan")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("decline")
      .setDescription("Politely decline a request, offer, or pitch")
      .addStringOption((option) =>
        option
          .setName("reason")
          .setDescription("Optional brief reason")
          .setRequired(false)
          .setMaxLength(200)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("collab")
      .setDescription("Send sponsorship / partnership inquiry instructions")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("urgent")
      .setDescription("Send an urgent-only email escalation notice")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("scam-warn")
      .setDescription("Send a detailed impersonation & scam warning notice")
      .addStringOption((opt) =>
        opt
          .setName("impersonator")
          .setDescription("Optional fake username/ID to warn about")
          .setRequired(false)
          .setMaxLength(100)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("scam-preset")
      .setDescription("Send a specific scam or impersonation warning preset")
      .addStringOption((opt) =>
        opt
          .setName("type")
          .setDescription("Choose the scam/impersonation warning type")
          .setRequired(true)
          .addChoices(...SCAM_PRESET_CHOICES)
      )
      .addStringOption((opt) =>
        opt
          .setName("impersonator")
          .setDescription("Optional fake username/ID to call out")
          .setRequired(false)
          .setMaxLength(100)
      )
      .addBooleanOption((opt) =>
        opt
          .setName("plain")
          .setDescription("Send as plain text instead of an embed card")
          .setRequired(false)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("custom")
      .setDescription("Send a one-off custom automated message")
      .addStringOption((option) =>
        option
          .setName("message")
          .setDescription("The custom message to send")
          .setRequired(true)
          .setMaxLength(1500)
      )
      .addBooleanOption((option) =>
        option
          .setName("plain")
          .setDescription("Send as plain text instead of an embed card")
          .setRequired(false)
      )
  ),

  // Custom Preset Manager
  withUserInstall(
    new SlashCommandBuilder()
      .setName("add-preset")
      .setDescription("Create and save a custom reply preset via popup modal")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("use-preset")
      .setDescription("Send one of your saved custom presets")
      .addStringOption((option) =>
        option
          .setName("name")
          .setDescription("Name of your custom preset")
          .setRequired(true)
          .setAutocomplete(true)
      )
      .addBooleanOption((option) =>
        option
          .setName("plain")
          .setDescription("Send as plain text instead of an embed card")
          .setRequired(false)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("delete-preset")
      .setDescription("Delete one of your saved custom presets")
      .addStringOption((option) =>
        option
          .setName("name")
          .setDescription("Name of the custom preset to delete")
          .setRequired(true)
          .setAutocomplete(true)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("preview")
      .setDescription("Privately preview a built-in auto-reply preset")
      .addStringOption((option) =>
        option
          .setName("preset")
          .setDescription("Preset to preview")
          .setRequired(false)
          .addChoices(...PRESET_CHOICES)
      )
      .addBooleanOption((option) =>
        option
          .setName("plain")
          .setDescription("Preview as plain text instead of an embed card")
          .setRequired(false)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("presets")
      .setDescription("List all built-in and custom saved presets")
  ),

  // Personal Snippets, Notes & To-Dos
  withUserInstall(
    new SlashCommandBuilder()
      .setName("snippet")
      .setDescription("Manage and send reusable personal text snippets")
      .addSubcommand((sub) =>
        sub.setName("add").setDescription("Create a new snippet via popup modal")
      )
      .addSubcommand((sub) =>
        sub
          .setName("send")
          .setDescription("Send a saved snippet in this chat")
          .addStringOption((opt) =>
            opt
              .setName("name")
              .setDescription("Snippet name")
              .setRequired(true)
              .setAutocomplete(true)
          )
      )
      .addSubcommand((sub) =>
        sub.setName("list").setDescription("List all saved snippets privately")
      )
      .addSubcommand((sub) =>
        sub
          .setName("delete")
          .setDescription("Delete a saved snippet")
          .addStringOption((opt) =>
            opt
              .setName("name")
              .setDescription("Snippet name")
              .setRequired(true)
              .setAutocomplete(true)
          )
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("note")
      .setDescription("Manage private personal notes & reminders")
      .addSubcommand((sub) =>
        sub
          .setName("add")
          .setDescription("Save a private note")
          .addStringOption((opt) =>
            opt
              .setName("text")
              .setDescription("Note content")
              .setRequired(true)
              .setMaxLength(500)
          )
      )
      .addSubcommand((sub) =>
        sub.setName("list").setDescription("View all saved notes privately")
      )
      .addSubcommand((sub) =>
        sub
          .setName("remove")
          .setDescription("Remove a note by its number")
          .addIntegerOption((opt) =>
            opt
              .setName("number")
              .setDescription("Note number from /note list")
              .setRequired(true)
              .setMinValue(1)
          )
      )
      .addSubcommand((sub) =>
        sub.setName("clear").setDescription("Delete all saved notes")
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("todo")
      .setDescription("Private To-Do manager with priorities")
      .addSubcommand((sub) =>
        sub
          .setName("add")
          .setDescription("Add a new to-do item")
          .addStringOption((opt) =>
            opt
              .setName("task")
              .setDescription("Task description")
              .setRequired(true)
              .setMaxLength(300)
          )
          .addStringOption((opt) =>
            opt
              .setName("priority")
              .setDescription("Priority level")
              .setRequired(false)
              .addChoices(
                { name: "High", value: "high" },
                { name: "Medium", value: "medium" },
                { name: "Low", value: "low" }
              )
          )
      )
      .addSubcommand((sub) =>
        sub
          .setName("done")
          .setDescription("Mark a to-do item as completed")
          .addIntegerOption((opt) =>
            opt
              .setName("number")
              .setDescription("Task number from /todo list")
              .setRequired(true)
              .setMinValue(1)
          )
      )
      .addSubcommand((sub) =>
        sub.setName("list").setDescription("View your to-do list privately")
      )
      .addSubcommand((sub) =>
        sub.setName("clear").setDescription("Clear completed or all to-dos")
          .addBooleanOption((opt) =>
            opt
              .setName("all")
              .setDescription("Clear ALL tasks instead of only completed ones")
              .setRequired(false)
          )
      )
  ),

  // Inspector & Utilities
  withUserInstall(
    new SlashCommandBuilder()
      .setName("userinfo")
      .setDescription("Inspect a Discord user's account age, ID, and badges")
      .addUserOption((opt) =>
        opt
          .setName("user")
          .setDescription("User to inspect (defaults to yourself)")
          .setRequired(false)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("avatar")
      .setDescription("View a Discord user's avatar in full size")
      .addUserOption((opt) =>
        opt
          .setName("user")
          .setDescription("User whose avatar to view (defaults to yourself)")
          .setRequired(false)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("time")
      .setDescription("Check the current time in a city or timezone")
      .addStringOption((opt) =>
        opt
          .setName("zone")
          .setDescription("City or IANA timezone (e.g. London, Tokyo, America/New_York, PST)")
          .setRequired(true)
          .setMaxLength(60)
      )
  ),

  // Groq AI Commands (strictly private / ephemeral)
  withUserInstall(
    new SlashCommandBuilder()
      .setName("ai-ask")
      .setDescription("Ask Groq AI anything privately (never shows in chat)")
      .addStringOption((opt) =>
        opt
          .setName("prompt")
          .setDescription("Your question or request for Groq AI")
          .setRequired(true)
          .setMaxLength(4000)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("ai-detailed")
      .setDescription("Open a large prompt box for a long, detailed private Groq AI response")
      .addStringOption((opt) =>
        opt
          .setName("style")
          .setDescription("Response style")
          .setRequired(false)
          .addChoices(
            { name: "Comprehensive Breakdown", value: "comprehensive" },
            { name: "Step-by-Step Guide", value: "step-by-step" },
            { name: "Detailed Email Draft", value: "email-draft" },
            { name: "Pros & Cons Analysis", value: "pros-cons" }
          )
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("ai-draft")
      .setDescription("Have Groq AI privately draft a reply to an incoming DM")
      .addStringOption((opt) =>
        opt
          .setName("message")
          .setDescription("The message someone sent you")
          .setRequired(true)
          .setMaxLength(4000)
      )
      .addStringOption((opt) =>
        opt
          .setName("tone")
          .setDescription("Tone for the drafted reply")
          .setRequired(false)
          .addChoices(
            { name: "Professional", value: "professional" },
            { name: "Friendly", value: "friendly" },
            { name: "Firm / Direct", value: "firm" },
            { name: "Short", value: "short" }
          )
      )
  ),

  // Control Panel & Settings
  withUserInstall(
    new SlashCommandBuilder()
      .setName("panel")
      .setDescription("Open Jordan's Assistant private interactive control panel")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("set-eta")
      .setDescription("Set the default reply timeframe shown on email & auto-reply cards")
      .addStringOption((option) =>
        option
          .setName("timeframe")
          .setDescription("e.g. Within 24 hours, 2-3 business days, or 'reset' for .env default")
          .setRequired(true)
          .setMaxLength(100)
      )
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("set-theme")
      .setDescription("Customize default embed hex color, footer text, and thumbnail URL")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("set-reply")
      .setDescription("Edit the default auto-reply message")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("reset-reply")
      .setDescription("Reset the default auto-reply back to the original text")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("toggle-mode")
      .setDescription("Switch default /hey-there format between Embed Card and Plain Text")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("status")
      .setDescription("Show Jordan's Assistant status, uptime, and usage stats")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("stats")
      .setDescription("Show detailed auto-reply usage statistics")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("ping")
      .setDescription("Check response latency")
  ),

  withUserInstall(
    new SlashCommandBuilder()
      .setName("help")
      .setDescription("Show all Jordan's Assistant commands")
  ),

  // 5 Message Context Menu Commands (Discord max is 5)
  withUserInstall(
    new ContextMenuCommandBuilder()
      .setName("Send Auto-Reply")
      .setType(ApplicationCommandType.Message)
  ),
  withUserInstall(
    new ContextMenuCommandBuilder()
      .setName("Send Contact Card")
      .setType(ApplicationCommandType.Message)
  ),
  withUserInstall(
    new ContextMenuCommandBuilder()
      .setName("Send Remind-Email")
      .setType(ApplicationCommandType.Message)
  ),
  withUserInstall(
    new ContextMenuCommandBuilder()
      .setName("Save Message to Notes")
      .setType(ApplicationCommandType.Message)
  ),
  withUserInstall(
    new ContextMenuCommandBuilder()
      .setName("AI Draft Reply")
      .setType(ApplicationCommandType.Message)
  ),
];
