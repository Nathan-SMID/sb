import { cleanId } from "../../utils/SelfKit.js";
import { robApi } from "../../utils/RobKit.js";

export default {
  name: "renamerc",
  description: "Renommer un groupe DM ou un salon de serveur",
  usage: "renamerc <nom> | renamerc <#salon|id> <nom>",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message, args) {
    let channelId = message.channel.id;
    let name = args.join(" ").trim();
    const mentioned = message.mentions?.channels?.first?.();
    if (mentioned) {
      channelId = mentioned.id;
      name = args.slice(1).join(" ").trim();
    } else if (cleanId(args[0])) {
      channelId = cleanId(args[0]);
      name = args.slice(1).join(" ").trim();
    }
    name = name.slice(0, 100);
    if (!name) return message.channel.send("> Usage: `renamerc <nom> | renamerc <#salon|id> <nom>`");
    const res = await robApi(client, "PATCH", `/channels/${channelId}`, { name });
    if (res.status < 200 || res.status >= 300) return message.channel.send(`> ❌ HTTP ${res.status}`);
    return message.channel.send(`> ✅ <#${channelId}> renommé en \`${name}\`.`);
  },
};
