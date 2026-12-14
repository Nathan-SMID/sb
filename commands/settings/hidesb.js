import { clearActivity } from "../../utils/RobKit.js";
import { stopAllRotations } from "../../utils/RpcPresets.js";
import { startAllRotations } from "../../utils/RpcPresets.js";
import { stopAllServerTimers, startAutobump, startAutostats } from "../../utils/ServerKit.js";
import { startSelfAutomation, stopAllSelfTimers } from "../../utils/SelfKit.js";

export default {
  name: "hidesb",
  description: "Masque toute trace du selfbot (RPC, rotations, AFK, vocaux...)",
  usage: "hidesb [restore]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    if (String(args[0] || "").toLowerCase() === "restore") {
      startAllRotations(client);
      startAutobump(client);
      startAutostats(client);
      startSelfAutomation(client);
      return message.channel.send("> ✅ Traces restaurées.");
    }
    await clearActivity(client);
    stopAllRotations();
    stopAllServerTimers();
    stopAllSelfTimers();
    try { client.user?.setAFK?.(false); } catch (e) {}
    return message.channel.send("> ✅ Traces masquées (`hidesb restore` pour rétablir).");
  },
};
