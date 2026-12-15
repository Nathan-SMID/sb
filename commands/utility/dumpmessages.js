import fs from "fs";
import path from "path";

export default {
  name: "dumpmessages",
  description: "Exporte les derniers messages du salon dans un fichier JSON local",
  aliases: ["msgdump", "exportmsgs"],
  usage: "dumpmessages [nombre]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 12,

  async execute(client, message, args) {
    const count = Math.min(Math.max(parseInt(args[0], 10) || 50, 1), 500);

    let fetched;
    try {
      fetched = await message.channel.messages.fetch({ limit: count });
    } catch (err) {
      return message.channel.send(`> ❌ Lecture impossible (${err.message}).`);
    }

    const messages = [...fetched.values()].map((m) => ({
      id: m.id,
      authorId: m.author?.id || null,
      authorTag: m.author?.tag || m.author?.username || "?",
      content: String(m.content || ""),
      createdAt: m.createdAt?.toISOString?.() || null,
      editedAt: m.editedAt?.toISOString?.() || null,
      pinned: !!m.pinned,
      attachments: [...(m.attachments?.values?.() || [])].map((a) => a.url || a.proxyURL).slice(0, 5),
      embeds: (m.embeds || []).length,
    }));

    const dir = path.join(process.cwd(), "data", "dumps");
    fs.mkdirSync(dir, { recursive: true });
    const safeName = String(message.channel.id || "dm").replace(/\D/g, "") || "dm";
    const file = path.join(dir, `${safeName}-${Date.now()}.json`);
    fs.writeFileSync(file, JSON.stringify({
      exportedAt: new Date().toISOString(),
      guildId: message.guild?.id || null,
      channelId: message.channel?.id || null,
      count: messages.length,
      messages,
    }, null, 2));

    await message.channel.send(
      `> 💾 **${messages.length}** message(s) exporté(s)\n> Fichier : \`${path.relative(process.cwd(), file)}\``
    );
  },
};
