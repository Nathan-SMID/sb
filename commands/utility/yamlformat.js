import yaml from "js-yaml";
import { codeBlock } from "../../utils/functions.js";
import { multilineText } from "../../utils/TextInput.js";

export default {
  name: "yamlformat",
  description: "Valide et reformate du YAML",
  aliases: ["yaml", "prettifyyaml"],
  usage: "yamlformat <yaml> | (en réponse)",
  category: "utility",
  type: "both",
  permissions: ["SendMessages"],
  cooldown: 2,

  async execute(client, message, args) {
    const raw = multilineText(message, args)
      .replace(/^```(?:ya?ml)?\s*/i, "")
      .replace(/```$/, "")
      .trim();

    if (!raw) return message.channel.send("> ❌ Fournis du YAML ou réponds à un message.");

    let data;
    try {
      data = yaml.load(raw);
    } catch (err) {
      const mark = err.mark ? ` (ligne ${err.mark.line + 1}, colonne ${err.mark.column + 1})` : "";
      return message.channel.send(`> ❌ YAML invalide${mark} : \`${err.reason || err.message}\``);
    }

    if (data === undefined || data === null) {
      return message.channel.send("> ❌ Document YAML vide.");
    }

    const output = yaml.dump(data, { indent: 2, lineWidth: 100, noRefs: true });
    const type = Array.isArray(data) ? `tableau de ${data.length}` : typeof data === "object" ? `${Object.keys(data).length} clé(s)` : typeof data;

    await message.channel.send(
      `> 📦 **YAML valide** — ${type}\n${codeBlock(output.slice(0, 1700), "yaml")}`
    );
  },
};
