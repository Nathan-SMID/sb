import { formatSpotify } from "../../utils/RpcPresets.js";

export default {
  name: "listspotify",
  description: "Lister vos RPCs Spotify",
  usage: "listspotify",
  category: "rpcs",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 3,

  async execute(client, message) {
    return message.channel.send(formatSpotify());
  },
};
