import chalk from 'chalk';
import { log, loadConfig } from '../../utils/functions.js';

const GITHUB = 'https://github.com/Nathan-SMID/sb';
const SUPPORT = 'https://discord.gg/katuya';
const RULE = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';
const FOOTER = `[GitHub](${GITHUB})  •  [Support](${SUPPORT})`;

function header(title) {
    return `${RULE}\n  ${title}\n${RULE}`;
}

function chunks(items, size) {
    const out = [];
    for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
    return out;
}

function linesOf(items, perLine, separator = ' · ') {
    return chunks(items, perLine).map(chunk => chunk.join(separator));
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

            if (!args.length) {
                const counts = new Map();
                commands.forEach(c => {
                    const cat = c.category || 'general';
                    counts.set(cat, (counts.get(cat) || 0) + 1);
                });
                const sorted = [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
                const categories = sorted.map(([cat, n]) => `\`${cat}\` (${n})`);

                const text = [
                    header(`${emoji}  AZUR SB  ·  ${commands.size} commandes`),
                    '',
                    `**Préfixe :** \`${prefix}\`  •  **${sorted.length}** catégories`,
                    '',
                    '**Utilisation**',
                    `\`${prefix}help <catégorie>\`  → liste des commandes`,
                    `\`${prefix}help .<commande>\`  → détail d’une commande`,
                    '',
                    '**Catégories**',
                    ...linesOf(categories, 3),
                    '',
                    FOOTER,
                ].join('\n');

                log(`${message.author.tag} used help menu`, 'debug');
                return message.channel.send(text.slice(0, 1900));
            }

            const firstArg = args[0].toLowerCase();

            if (firstArg.startsWith(prefix)) {
                const commandName = firstArg.slice(prefix.length);
                const command = commands.get(commandName) ||
                    [...commands.values()].find(cmd => cmd.aliases?.includes(commandName));

                if (!command) {
                    return message.channel.send(`> ❌ Aucune commande nommée \`${commandName}\`.`);
                }

                const usageArg = command.usage && command.usage !== command.name ? ` ${command.usage}` : '';
                const lines = [
                    header(`📌  ${prefix}${command.name}`),
                    '',
                    `**Description :** ${command.description || '—'}`,
                    `**Utilisation :** \`${prefix}${command.name}${usageArg}\``,
                    `**Catégorie :** \`${command.category || 'general'}\`  •  **Délai :** ${command.cooldown || 3}s`,
                ];
                if (command.aliases?.length) {
                    lines.push(`**Alias :** ${command.aliases.map(a => `\`${a}\``).join(', ')}`);
                }
                if (command.permissions?.length) {
                    lines.push(`**Permissions :** ${command.permissions.map(p => `\`${p}\``).join(', ')}`);
                }
                if (command.type) lines.push(`**Type :** \`${command.type}\``);
                lines.push('', FOOTER);

                log(`${message.author.tag} used help for "${commandName}"`, 'debug');
                return message.channel.send(lines.join('\n').slice(0, 1900));
            }

            const categoryName = firstArg;
            const found = [...commands.values()].filter(c => (c.category || 'general').toLowerCase() === categoryName);

            if (!found.length) {
                return message.channel.send(`> ❌ Catégorie \`${categoryName}\` introuvable.`);
            }

            const names = [...new Set(found.map(c => c.name))].sort().map(n => `\`${n}\``);
            const text = [
                header(`📂  ${categoryName.toUpperCase()}  ·  ${found.length} commandes`),
                '',
                '**Commandes**',
                ...linesOf(names, 6),
                '',
                `Détail : \`${prefix}help .<commande>\``,
                '',
                FOOTER,
            ].join('\n');

            log(`${message.author.tag} used help for category "${categoryName}"`, 'debug');
            return message.channel.send(text.slice(0, 1900));
        } catch (error) {
            console.error(chalk.red('[ERROR] Error in help command:'), error);
            return message.channel.send('> ❌ Erreur lors de l’affichage de l’aide.');
        }
    }
};
