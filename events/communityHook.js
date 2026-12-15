import { listPolls, votePollByEmoji, listGiveaways, enterGiveaway } from "../utils/CommunityKit.js";

function resolveGid(msg) {
  return msg.guild?.id || "dm";
}

export default {
  name: "messageReactionAdd",
  once: false,

  execute: async (client, reaction, user) => {
    try {
      if (user?.bot || user?.id === client.user?.id) return;
      const msg = reaction.message;
      if (!msg?.id) return;
      const gid = resolveGid(msg);
      const emoji = reaction.emoji?.name;

      const poll = listPolls(gid, 100).find((p) => p.messageId === msg.id);
      if (poll) votePollByEmoji(gid, poll.id, user.id, emoji);

      const giveaway = listGiveaways(gid, 100).find((g) => g.messageId === msg.id);
      if (giveaway && emoji === "🎉") enterGiveaway(gid, giveaway.id, user.id);
    } catch {
      // réaction ignorée
    }
  },
};
