import chalk from 'chalk';
import { log, loadConfig } from '../../utils/functions.js';

const GITHUB = 'https://github.com/Nathan-SMID/sb';
const SUPPORT = 'https://discord.gg/katuya';
const RULE = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';

function columns(items, perLine, width) {
  const out = [];
  for (let i = 0; i < items.length; i += perLine) {
    const chunk = items.slice(i, i + perLine);
    out.push(chunk.map(x => x.padEnd(width)).join('').trimEnd());
  }
  return out;
}

function header(title) {
  return `${RULE}\n  ${title}\n${RULE}`;
}

export default {
    name: 'help',
    description: 'Display help information for commands',
    aliases: ['commands', 'cmds', 'h'],
    usage: '[command name]',
    category: 'general',
    type: 'both',
    permissions: ['SendMessages'],
    cooldown: 5,

    execute: async (client, message, args) => {
        try {
            const { commands } = client;
            const prefix = client.prefix;
            const cfg = loadConfig();
            const emoji = cfg?.selfbot?.help_emoji || '⚡';

            // Accueil : toutes les catégories avec leur nombre de commandes
            if (!args.length) {
                const counts = new Map();
                commands.forEach(c => {
                    const cat = c.category || 'general';
                    counts.set(cat, (counts.get(cat) || 0) + 1);
                });
                const sorted = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
                const cats = sorted.map(([cat, n]) => `• ${cat.padEnd(12)} \`${String(n).padStart(3)}\``);

                const lines = [
                    header(`${emoji}  AZUR SB  ·  ${commands.size} commandes`),
                    '',
                    `**Préfixe :** \`${prefix}\``,
                    '',
                    `**Catégories (${sorted.length})**`,
                    ...columns(cats, 2, 28),
                    '',
                    '**Utilisation**',
                    `  \`${prefix}help <catégorie>\`   liste les commandes`,
                    `  \`${prefix}help .<commande>\`  détail d’une commande`,
                    '',
                    `[GitHub](${GITHUB})  •  [Support](${SUPPORT})`,
                ];
                return message.channel.send(lines.join('\n').slice(0, 1900));
            }

            const firstArg = args[0].toLowerCase();

            // Détail d'une commande : .help .nom
            if (firstArg.startsWith(prefix)) {
                const commandName = firstArg.slice(prefix.length);
                const command = commands.get(commandName) ||
                    [...commands.values()].find(cmd => cmd.aliases?.includes(commandName));

                if (!command) {
                    return message.channel.send(`> ❌ Aucune commande nommée \`${commandName}\`.`);
                }

                const lines = [
                    header(`📌  ${prefix}${command.name}`),
                    '',
                    `**Description :** ${command.description || '—'}`,
                    `**Utilisation :** \`${prefix}${command.name}${command.usage ? ' ' + command.usage : ''}\``,
                    `**Catégorie :** \`${command.category || 'general'}\``,
                    `**Délai :** ${command.cooldown || 3}s`,
                ];
                if (command.aliases?.length) lines.push(`**Alias :** ${command.aliases.map(a => `\`${a}\``).join(', ')}`);
                if (command.permissions?.length) lines.push(`**Permissions :** ${command.permissions.map(p => `\`${p}\``).join(', ')}`);
                if (command.type) lines.push(`**Type :** \`${command.type}\``);
                lines.push('', `[GitHub](${GITHUB})  •  [Support](${SUPPORT})`);

                log(`${message.author.tag} used help for "${commandName}"`, 'debug');
                return message.channel.send(lines.join('\n').slice(0, 1900));
            }

            // Liste d'une catégorie : .help categorie
            const categoryName = firstArg;
            const found = [...commands.values()].filter(c => (c.category || 'general').toLowerCase() === categoryName);

            if (!found.length) {
                return message.channel.send(`> ❌ Catégorie \`${categoryName}\` introuvable.`);
            }

            const names = found.map(c => `\`${c.name}\``).sort();
            const lines = [
                header(`📂  ${categoryName.toUpperCase()}  ·  ${found.length} commandes`),
                '',
                ...columns(names, 4, 20),
                '',
                `Pour le détail : \`${prefix}help .<commande>\``,
                '',
                `[GitHub](${GITHUB})  •  [Support](${SUPPORT})`,
            ];

            log(`${message.author.tag} used help for category "${categoryName}"`, 'debug');
            return message.channel.send(lines.join('\n').slice(0, 1900));
        } catch (error) {
            console.error(chalk.red('[ERROR] Error in help command:'), error);
            return message.channel.send('> ❌ Erreur lors de l’affichage de l’aide.');
        }
    }
};
