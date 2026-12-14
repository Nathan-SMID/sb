import { loadTroll } from "../utils/TrollKit.js";
import { isDmLike, isGroupLike } from "../utils/TrollKit.js";

const LINES = [
  "mdr t'as cru ?",
  "je t'écoute... pas vraiment.",
  "ça sent la question piège.",
  "réessaie quand tu auras plus de sommeil.",
  "je suis là pour rien, comme toi.",
  "tu parles au bon bot, mauvaise personne.",
];

export default {
  name: "messageCreate",
  once: false,

  async execute(client, message) {
    if (!message?.author?.id || message.author.id === client.user?.id) return;
    try {
      const data = loadTroll();
      const t = data.trollai;
      if (!t?.enabled) return;
      if (t.ignoreBots && message.author?.bot) return;

      const mentioned = message.mentions?.has?.(client.user?.id);
      const dm = isDmLike(message.channel);
      const group = isGroupLike(message.channel);

      if (dm && !t.mp) return;
      if (group && !t.group) return;
      if (!dm && !group && !t.server && !mentioned) return;
      if (!dm && !group && t.channel && !mentioned) return;
      if (!mentioned && !dm && !group) return; // si pas mention, ne répond qu'en mp/group selon flags

      const pick = LINES[Math.floor(Math.random() * Math.min(LINES.length, 2 + (t.aggressiveness || 1)))];
      await message.channel.send(pick).catch(() => {});
    } catch (e) {}
  },
};
