import {
  makeSandbox,
  safeExecute,
  testState,
  startTest,
  stopTest,
  recordResult,
  finishTest,
  sleep,
  formatStatus,
} from "../../utils/SelfTestKit.js";

const PROTECTED = new Set([
  "shutdown",
  "restart",
  "reload",
  "refresh",
  "setactivity",
  "setavatar",
  "setstatus",
  "setpresence",
  "rpc",
  "status",
  "quit",
  "exit",
]);

export default {
  name: "selftest",
  description: "Teste chaque commande les unes après les autres avec un délai de 3 secondes",
  aliases: ["cmdtest", "testall", "checkall"],
  usage: "selftest [délai-ms] | stop | status | errors",
  category: "self",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 20,

  async execute(client, message, args) {
    const sub = (args[0] || "").toLowerCase();
    const state = testState();

    if (sub === "stop") {
      if (!state.running) return message.channel.send("> ℹ️ Aucun test en cours.");
      stopTest();
      return message.channel.send("> ⏹️ Arrêt demandé après la commande en cours.");
    }

    if (sub === "status") return message.channel.send(formatStatus());

    if (sub === "errors") {
      if (!state.errors.length) return message.channel.send("> ✅ Aucune erreur enregistrée.");
      const lines = state.errors.slice(0, 15).map((e) => `> • \`${e.name}\` — ${e.detail}`);
      return message.channel.send(
        `> ❌ **${state.errors.length}** anomalie(s)\n${lines.join("\n")}`.slice(0, 1900)
      );
    }

    if (state.running) {
      return message.channel.send("> ⚠️ Un test est déjà en cours. Utilise `stop` pour l'arrêter.");
    }

    const delay = Number.isFinite(parseInt(args[0], 10))
      ? Math.min(Math.max(parseInt(args[0], 10), 0), 60000)
      : 3000;

    const commands = [...(client.commands?.values() || [])].filter(
      (cmd) => cmd?.name && cmd.name !== "selftest" && typeof cmd.execute === "function"
    );

    if (!commands.length) return message.channel.send("> ⚠️ Aucune commande chargée dans `client.commands`.");

    startTest(commands.length, delay);

    await message.channel.send(
      `> 🧪 **Test lancé** — ${commands.length} commandes, ${delay}ms entre chacune.\n` +
        "> Environnement simulé : aucun message réel n'est envoyé, aucun membre n'est modifié.\n" +
        `> Suivi : \`${client.prefix}selftest status\` • Arrêt : \`${client.prefix}selftest stop\``
    );

    for (const command of commands) {
      if (testState().stopped) break;

      const sandbox = makeSandbox(client, command.name);
      if (command.selfTestSkip || PROTECTED.has(command.name)) {
        recordResult(command.name, { status: "skip" });
      } else {
        const result = await safeExecute(command, sandbox.client, sandbox.message);
        recordResult(command.name, result);
      }

      const current = testState();
      if (current.index % 20 === 0 && !current.stopped) {
        await message.channel.send(formatStatus()).catch(() => null);
      }

      if (current.stopped) break;
      if (current.index < current.total) await sleep(delay);
    }

    finishTest();
    const final = testState();
    const lines = final.errors.slice(0, 15).map((e) => `> • \`${e.name}\` — ${e.detail}`);

    await message.channel.send(
      (
        `> 🧪 **Test terminé** — ${final.index}/${final.total} commandes\n` +
        `> ✅ OK ${final.counts.ok} • ❌ erreurs ${final.counts.error} • ⏳ timeouts ${final.counts.timeout} • ⏭️ ignorées ${final.counts.skip}\n` +
        (lines.length ? `> \n> **Anomalies :**\n${lines.join("\n")}` : "> \n> Aucune anomalie détectée.") +
        `\n> Détail complet : \`${client.prefix}selftest errors\``
      ).slice(0, 1950)
    );
  },
};
