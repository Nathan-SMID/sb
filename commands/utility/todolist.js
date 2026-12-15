import { addTodo, listTodos, toggleTodo, removeTodo, clearTodos } from "../../utils/TrackerKit.js";

export default {
  name: "todolist",
  description: "Liste personnelle de tâches",
  aliases: ["tasks", "mylist"],
  usage: "todolist [add <texte> | list | done <id> | remove <id> | clear]",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 4,

  async execute(client, message, args) {
    const gid = message.guild?.id || "dm";
    const userId = message.author.id;
    const sub = (args[0] || "").toLowerCase();

    if (sub === "add") {
      const text = args.slice(1).join(" ").trim();
      if (!text) return message.channel.send(`> ℹ️ \`${client.prefix}todolist add <texte>\``);
      const item = addTodo(gid, userId, text);
      return message.channel.send(`> ✅ Tâche \`${item.id}\` ajoutée : ${item.text}`);
    }

    if (sub === "done" || sub === "check") {
      if (!args[1]) return message.channel.send(`> ℹ️ \`${client.prefix}todolist done <id>\``);
      const item = toggleTodo(gid, args[1]);
      if (!item) return message.channel.send("> ⚠️ Tâche introuvable.");
      return message.channel.send(`> ${item.done ? "☑️" : "⬜"} Tâche marquée ${item.done ? "faite" : "à faire"}.`);
    }

    if (sub === "remove" || sub === "del") {
      if (!args[1]) return message.channel.send(`> ℹ️ \`${client.prefix}todolist remove <id>\``);
      const removed = removeTodo(gid, args[1]);
      return message.channel.send(removed ? `> 🗑️ ${removed} tâche(s) supprimée(s).` : "> ⚠️ Tâche introuvable.");
    }

    if (sub === "clear") {
      const total = clearTodos(gid, userId);
      return message.channel.send(`> 🧹 **${total}** tâche(s) effacée(s).`);
    }

    const items = listTodos(gid, userId);
    if (!items.length) return message.channel.send("> 📭 Aucune tâche. Ajoute-en une avec `add`.");
    const lines = items.slice(0, 15).map((t) => `> ${t.done ? "☑️" : "⬜"} \`${t.id}\` ${t.text}`);
    const left = items.filter((t) => !t.done).length;
    return message.channel.send(`> 📝 **Tâches** — ${left} à faire / ${items.length}\n${lines.join("\n")}`.slice(0, 1900));
  },
};
