export function bar(pct) {
  const n = Math.max(0, Math.min(10, Math.round(pct / 10)));
  return "█".repeat(n) + "░".repeat(10 - n);
}

export function makeRandom(name, description, items, usage = name) {
  return {
    name, description, usage, category: "fun", cooldown: 2,
    async execute(client, message) {
      return message.channel.send(items[Math.floor(Math.random() * items.length)]);
    },
  };
}

export function makePercent(name, description, label) {
  return {
    name, description, usage: `${name} <@utilisateur>`, category: "fun", cooldown: 2,
    async execute(client, message) {
      const user = message.mentions.users.first() || message.author;
      const pct = Math.floor(Math.random() * 101);
      return message.channel.send(`> ${user} : **${label}** ${pct}% \`${bar(pct)}\``);
    },
  };
}

export function makeAction(name, description, phrase) {
  return {
    name, description, usage: `${name} <@utilisateur>`, category: "fun", cooldown: 2,
    async execute(client, message) {
      const user = message.mentions.users.first();
      if (!user) return message.channel.send(`> Usage: \`${client.prefix}${name} <@utilisateur>\``);
      return message.channel.send(`> ${user} ${phrase}`);
    },
  };
}

export function makeText(name, description, fn, usage = name) {
  return {
    name, description, usage, category: "fun", cooldown: 2,
    async execute(client, message, args) {
      return message.channel.send(await fn(client, message, args));
    },
  };
}
