import { getGuildConfig, saveServers } from "../../utils/ServerConfig.js";

export default {
  name: "captcha",
  description: "Configure une vérification par question à l'arrivée d'un membre",
  aliases: ["captchaset", "anticraid"],
  usage: "captcha [on | off | question <q> | reponse <r> | role @rôle | show]",
  category: "server",
  type: "both",
  permissions: ["SendMessages", "ManageGuild"],
  cooldown: 5,

  async execute(client, message, args) {
    if (!message.guild) return message.channel.send("> ⚠️ Serveur uniquement.");

    const cfg = getGuildConfig(message.guild.id);
    const sub = (args[0] || "").toLowerCase();
    const c = cfg.captcha || { enabled: false, channelId: message.channel.id, roleId: null, question: "Quel est le nom du serveur ?", answer: message.guild.name };

    if (!sub || sub === "show") {
      return message.channel.send(
        `> 🔐 **Captcha** — ${c.enabled ? "actif" : "inactif"}\n` +
          `> Salon : ${c.channelId ? `<#${c.channelId}>` : "non défini"} • Rôle : ${c.roleId ? `<@&${c.roleId}>` : "aucun"}\n` +
          `> Question : ${c.question}`
      );
    }

    if (sub === "on" || sub === "off") {
      c.enabled = sub === "on";
      cfg.captcha = c;
      saveServers();
      return message.channel.send(`> 🔐 Captcha ${c.enabled ? "activé" : "désactivé"}.`);
    }

    if (sub === "question" || sub === "reponse" || sub === "réponse") {
      const value = args.slice(1).join(" ").trim();
      if (!value) return message.channel.send("> ℹ️ Fournis une valeur.");
      if (sub === "question") c.question = value.slice(0, 300);
      else c.answer = value.slice(0, 200);
      cfg.captcha = c;
      saveServers();
      return message.channel.send("> ✏️ Captcha mis à jour.");
    }

    if (sub === "role") {
      const role = message.mentions?.roles?.first();
      if (!role) return message.channel.send("> ℹ️ Mentionne un rôle.");
      c.roleId = role.id;
      cfg.captcha = c;
      saveServers();
      return message.channel.send(`> 🔐 Rôle <@&${role.id}> associé au captcha.`);
    }

    return message.channel.send(`> ⚠️ Sous-commande inconnue : \`${sub}\`.`);
  },
};
