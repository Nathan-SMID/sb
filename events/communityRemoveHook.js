import { listPolls, removePollVote, listGiveaways, removeGiveawayEntry } from "../utils/CommunityKit.js";

export default {
  name: "messageReactionRemove",
  once: false,

  execute: async (client, reaction, user) => {
    try {
      if (user?.bot) return;
      const msg = reaction.message;
      if (!msg?.id) return;
      const gid = msg.guild?.id || "dm";
      const emoji = reaction.emoji?.name;

      const poll = listPolls(gid, 100).find((p) => p.messageId === msg.id);
      if (poll) removePollVote(gid, poll.id, user.id);

      const giveaway = listGiveaways(gid, 100).find((g) => g.messageId === msg.id);
      if (giveaway && emoji === "🎉") removeGiveawayEntry(gid, giveaway.id, user.id);
    } catch {
      // réaction ignorée
    }
  },
};
