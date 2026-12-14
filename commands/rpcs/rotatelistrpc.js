import { formatRotations } from "../../utils/RpcPresets.js";

export default {
  name: "rotatelistrpc",
  description: "Lister les rotations RPC",
  usage: "rotatelistrpc",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    return message.channel.send(formatRotations());
  },
};
