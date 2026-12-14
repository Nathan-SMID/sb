import { formatRpcs } from "../../utils/RpcPresets.js";

export default {
  name: "listrpc",
  description: "Lister vos RPCs",
  usage: "listrpc",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    return message.channel.send(formatRpcs());
  },
};
