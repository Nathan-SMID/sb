import { ensureTimer, getSelfConfig, setFlag, stopTimer } from "../../utils/SelfKit.js";

export default {
  name: "hiberne",
  description: "Active ou désactive le mode hibernation pour éviter la déco auto d'inactivité",
  usage: "hiberne [on/off/status]",
  category: "settings",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    const sub = String(args[0] || "").toLowerCase();
    if (!["on", "off", "status"].includes(sub)) return message.channel.send(`> Hibernation: ${getSelfConfig().flags.hiberne ? "on" : "off"}`);
    if (sub === "status") return message.channel.send(`> Hibernation: ${getSelfConfig().flags.hiberne ? "on" : "off"}`);
    setFlag("hiberne", sub === "on");
    if (sub === "off") stopTimer("hiberne");
    else ensureTimer("hiberne", 60000, () => {
      try { client.user?.setStatus?.(client.user.presence?.status || "online"); } catch (e) {}
    });
    return message.channel.send(`> ✅ Hibernation: ${sub}`);
  },
};
