
import cron from "node-cron";
import axios from "axios";
import moment from "moment-timezone";
import { playAdhan } from "../utils/voice.js";

const {
  CITY,
  COUNTRY,
  TIMEZONE,
  TEXT_CHANNEL_ID,
  VOICE_CHANNEL_ID
} = process.env;

let cachedTimings = null;
let lastFetch = null;

async function fetchTimings() {
  const today = moment().tz(TIMEZONE).format("DD-MM-YYYY");
  if (lastFetch === today) return cachedTimings;

  const res = await axios.get("https://api.aladhan.com/v1/timingsByCity", {
    params: { city: CITY, country: COUNTRY, method: 4 }
  });

  cachedTimings = res.data.data.timings;
  lastFetch = today;
  return cachedTimings;
}

export const startPrayerCron = (client) => {
  cron.schedule("* * * * *", async () => {
    const timings = await fetchTimings();
    const now = moment().tz(TIMEZONE).format("HH:mm");

    for (const [name, time] of Object.entries(timings)) {
      const prayerTime = moment(time, "HH:mm");
      const before = prayerTime.clone().subtract(10, "minutes").format("HH:mm");

      const channel = await client.channels.fetch(TEXT_CHANNEL_ID);

      if (now === before) {
        channel.send({
          embeds: [{
            title: "🔔 تنبيه قبل الأذان",
            description: `باقي **10 دقائق** على أذان **${name}**`,
            color: 0xf1c40f
          }]
        });
      }

      if (now === time) {
        channel.send({
          embeds: [{
            title: "🕌 حان وقت الأذان",
            description: `أذان **${name}** — تقبل الله منا ومنكم`,
            color: 0x2ecc71
          }]
        });

        const voice = await client.channels.fetch(VOICE_CHANNEL_ID);
        playAdhan(voice);
      }
    }
  });
};
