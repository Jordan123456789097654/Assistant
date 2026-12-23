import { REST, Routes } from "discord.js";
import { pathToFileURL } from "node:url";
import { commands } from "./commands.js";
import { getConfig } from "./config.js";

export async function deployCommands() {
  const { token, clientId } = getConfig();
  const rest = new REST().setToken(token);
  const body = commands.map((cmd) => cmd.toJSON());

  console.log(`Registering ${body.length} global command(s)...`);
  await rest.put(Routes.applicationCommands(clientId), { body });
  console.log("Successfully registered global commands.");
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  deployCommands().catch((err) => {
    console.error("Failed to deploy commands:", err);
    process.exit(1);
  });
}
