import { dueReminders, formatDelay } from "../utils/ReminderStore.js";
import { log } from "../utils/functions.js";

const TICK_MS = 20 * 1000;

async function deliver(client, reminder) {
  const body =
    `> ⏰ **Rappel #${reminder.id}**\n` +
    `> Programmé il y a ${formatDelay(Date.now() - reminder.createdAt)}\n\n` +
    `« ${reminder.text} »`;

  if (reminder.channelId) {
    try {
      const channel = client.channels.cache.get(reminder.channelId)
        || (await client.channels.fetch(reminder.channelId).catch(() => null));
      if (channel?.send) {
        await channel.send(body);
        return;
      }
    } catch {
      // on tente le DM
    }
  }

  try {
    const user = await client.users.fetch(reminder.userId);
    const dm = await user.createDM();
    await dm.send(body);
  } catch (error) {
    log(`Rappel #${reminder.id} non distribué : ${error.message}`, "warn");
  }
}

export default {
  name: "ready",
  once: true,

  execute: async (client) => {
    const tick = async () => {
      try {
        const due = dueReminders();
        for (const reminder of due) await deliver(client, reminder);
      } catch (error) {
        log(`Erreur ticker rappels : ${error.message}`, "warn");
      }
    };

    setTimeout(tick, 5000);
    setInterval(tick, TICK_MS);
    log("Ticker de rappels démarré (20s).", "info");
  },
};
