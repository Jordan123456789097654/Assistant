# Jordan's Assistant (Private Discord User-Installed App)

A private, ToS-compliant Discord **User-Installed App** built exclusively for **Jordan Daniels**, with styled auto-replies, multi-language support, Groq AI drafting, a private control panel, and personal productivity tools.

## Highlights

- **Auto-Reply & Multi-Language**: `/hey-there [preset] [lang] [note] [plain]` (supports English, Spanish, French, German, Portuguese + Holiday presets).
- **Pre-filled Email Templates**: `/email-template <topic>` generates `mailto:contact@jordandaniels.site?subject=...&body=...`.
- **Timed Away / Holiday Mode**: `/away-mode <duration> [preset]` (e.g. `2h`, `3d`, `off`) auto-reverts when expired.
- **Private Control Panel**: `/panel` opens an ephemeral dashboard with buttons for presets, Plain/Embed toggle, and editing your default reply.
- **Theme Customizer**: `/set-theme` modal for custom embed hex color, footer text, and thumbnail URL.
- **Groq AI**: `/ai-ask <prompt> [public]`, `/ai-draft <message> [tone]`, and right-click **Apps → AI Draft Reply**.
- **User Inspector & Timezones**: `/userinfo [user]`, `/avatar [user]`, `/time <zone>`.
- **To-Do Manager, Notes & Snippets**: `/todo add|done|list|clear`, `/note add|list|remove|clear`, `/snippet add|send|list|delete`.
- **5 Right-Click Message Context Menus**:
  - **Send Auto-Reply**
  - **Send Contact Card**
  - **Send Remind-Email**
  - **Save Message to Notes**
  - **AI Draft Reply**

## Hosting on bot-hosting.net

1. Connect this GitHub repo (`https://github.com/Jordan123456789097654/Assistant.git`) or upload the project files (excluding `node_modules/`).
2. Set the **Main / Startup file** to `src/index.js` (Node.js 18+).
3. Add your environment variables in `.env` (or the panel's Startup/Environment settings):
   - `DISCORD_TOKEN`
   - `CLIENT_ID`
   - `OWNER_ID`
   - `GROQ_API_KEY` (optional, for AI commands)
4. Start the server — `src/index.js` automatically registers all 42 commands with Discord on boot and starts the bot.

## Setup (Local)

1. In the [Discord Developer Portal](https://discord.com/developers/applications), enable **User Install** under **Installation** with the `applications.commands` scope.
2. Copy `.env.example` to `.env` and fill in:
   - `DISCORD_TOKEN`
   - `CLIENT_ID`
   - `OWNER_ID` (your Discord User ID)
   - `GROQ_API_KEY` (from [console.groq.com](https://console.groq.com) for AI commands)
3. Run:
   ```bash
   npm install
   npm run deploy
   npm start
   ```
