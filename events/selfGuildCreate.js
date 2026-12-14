import { getSelfConfig, loadStore, sendLogEvent } from "../utils/SelfKit.js";
import { robApi } from "../utils/RobKit.js";

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export default {
  name: "guildCreate",
  once: false,

  async execute(client, guild) {
    if (!guild?.id) return;

    try {
      const antijoins = loadStore("antijoins.json", { enabled: false, message: "" });
      if (antijoins.enabled) {
        const channel = guild.systemChannel
          || guild.channels?.cache?.find(candidate => candidate.type === "GENERAL" || candidate.name === "general")
          || guild.channels?.cache?.first();
        if (channel?.send && antijoins.message) await channel.send(antijoins.message).catch(() => {});
        await sleep(500);
        await guild.leave().catch(() => {});
        return;
      }
    } catch (e) {}

    try {
      if (getSelfConfig().flags?.autonotif) {
        await robApi(client, "PATCH", `/users/@me/guild-settings/${guild.id}`, {
          muted: true,
          suppress_everyone: true,
          suppress_roles: true,
          message_notifications: 0,
        });
      }
    } catch (e) {}

    try {
      await sendLogEvent("vclive", {
        description: `Serveur rejoint: **${guild.name}** (\`${guild.id}\`)`,
        fields: [{ name: "Membres", value: String(guild.memberCount || 0) }],
      });
    } catch (e) {}
  },
};
