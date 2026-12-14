import { historyCounts } from "../../utils/PrevKit.js";

export default {
  name: "prevlist",
  description: "Affiche le nombre d'utilisateurs dans les tables prevname, prevdisplay et prevserv.",
  usage: "prevlist",
  category: "stalker",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    const counts = historyCounts();
    return message.channel.send([
      "> **Tables d'historique**",
      `> prevname: ${counts.prevname} utilisateur(s)`,
      `> prevdisplay: ${counts.prevdisplay} utilisateur(s)`,
      `> prevserv: ${counts.prevserv} utilisateur(s)`,
    ].join("\n"));
  },
};
