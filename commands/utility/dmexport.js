import fs from "fs";
import path from "path";
import { archiveDir, fetchMessages, resolveTarget, sleep } from "../../utils/ToolKit.js";
import { loadStore, saveStore } from "../../utils/SelfKit.js";

const MAX = 5000;
const PAGE = 100;
const STATE = "dmexport-state.json";

export default {
  name: "dmexport",
  description: "Archive une conversation en JSONL dans backup/dm-archive, reprise automatique après interruption.",
  usage: "dmexport <salon|user|lien> [limite] [--pause=400]",
  category: "utility",
  rank: 1,
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 10,

  async execute(client, message, args) {
    const target = resolveTarget(client, message, args[0]);
    if (!target) return message.channel.send("> Usage: `dmexport <salon|user|lien> [limite] [--pause=400]`");
    const limitArg = args.find(arg => /^\d+$/.test(arg));
    const limit = Math.min(Math.max(parseInt(limitArg, 10) || 500, 1), MAX);
    const pauseArg = args.find(arg => /^--pause=\d+$/.test(arg));
    const pause = Math.min(Math.max(parseInt(String(pauseArg).split("=")[1], 10) || 400, 100), 5000);

    const dir = archiveDir();
    const file = path.join(dir, `${target}.jsonl`);
    const states = loadStore(STATE, {});
    let before = states[target]?.before || null;
    let written = states[target]?.written || 0;
    const startWritten = written;
    let pages = 0;

    while (written < limit && pages < 50) {
      const batch = await fetchMessages(client, target, { before, limit: Math.min(PAGE, limit - written) });
      if (!batch.length) break;
      const lines = batch.map(msg => JSON.stringify({
        id: msg.id,
        channel_id: msg.channel_id,
        author_id: msg.author?.id,
        author: msg.author?.username,
        content: msg.content,
        timestamp: msg.timestamp,
        attachments: (msg.attachments || []).map(att => ({ id: att.id, name: att.filename, url: att.url })),
        embeds: msg.embeds || [],
      })).join("\n") + "\n";
      fs.appendFileSync(file, lines, "utf8");
      written += batch.length;
      before = batch[batch.length - 1].id;
      states[target] = { before, written };
      saveStore(STATE, states);
      pages++;
      await sleep(pause);
    }

    const done = written >= limit || pages >= 50;
    if (done) delete states[target];
    saveStore(STATE, states);
    return message.channel.send(
      `> ✅ ${written - startWritten} message(s) archivé(s) (total ${written}/${limit}) dans \`${path.relative(process.cwd(), file)}\`.${done ? "" : " Reprise dispo."}`
    );
  },
};
