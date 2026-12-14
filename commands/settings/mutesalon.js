import { orderedGuilds } from "../../utils/ServerKit.js";
import { robApi } from "../../utils/RobKit.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export default {
  name: "mutesalon",
  description: "Active ou désactive les notifications de tous les serveurs et MP existants",
  usage: "mutesalon all [on|off]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 60,

  async execute(client, message, args) {
    if (String(args[0] || "").toLowerCase() !== "all") return message.channel.send("> Usage: `mutesalon all [on|off]`");
    const muted = String(args[1] || "on").toLowerCase() !== "off";
    const guilds = orderedGuilds(client).slice(0, 200);
    let done = 0;
    for (const guild of guilds) {
      try {
        const response = await robApi(client, "PATCH", `/users/@me/guild-settings/${guild.id}`, {
          muted,
          suppress_everyone: muted,
          suppress_roles: muted,
          message_notifications: muted ? 0 : 1,
        });
        if (response.status >= 200 && response.status < 300) done++;
      } catch (e) {}
      await sleep(250);
    }
    return message.channel.send(`> ✅ ${done}/${guilds.length} serveur(s) ${muted ? "mis en sourdine" : "réactivé(s)"}.`);
  },
};
