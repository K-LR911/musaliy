
import { Client, GatewayIntentBits } from "discord.js";
import { startPrayerCron } from "./cron/prayerCron.js";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

client.once("ready", () => {
  console.log(`🕌 Bot logged in as ${client.user.tag}`);
  startPrayerCron(client);
});

client.login(process.env.TOKEN);
