import { log } from './functions.js';
import chalk from 'chalk';

/**
 * Check if a command can be executed in the current context
 * @param {Object} command - The command object
 * @param {Message} message - The message object
 * @param {Client} client - The Discord.js client
 * @returns {Object} - Object with canExecute and reason properties
 */
export function canExecuteCommand(command, message, client) {
    // Default result
    const result = {
        canExecute: true,
        reason: null
    };
    
    // Check command type restrictions
    if (command.type) {
        // DM only commands
        if (command.type === 'dm_only' && message.guild) {
            result.canExecute = false;
            result.reason = 'This command can only be used in DMs.';
            return result;
        }
        
        // Server only commands
        if (command.type === 'server_only' && !message.guild) {
            result.canExecute = false;
            result.reason = 'This command can only be used in servers.';
            return result;
        }
    }
    
    // Selfbot: the account runs the command as itself. Discord already
    // enforces what the account can do at API level, so bot-style permission
    // gates on command.permissions must not block execution here.
    
    return result;
}

/**
 * Execute a command with all necessary checks
 * @param {Object} command - The command object
 * @param {Client} client - The Discord.js client
 * @param {Message} message - The message object
 * @param {Array} args - Command arguments
 */
export async function executeCommand(command, client, message, args) {
    try {
        // Check if the command can be executed
        const { canExecute, reason } = canExecuteCommand(command, message, client);
        
        if (!canExecute) {
            // Send the reason to the user
            return message.channel.send(`> ❌ **Error:** ${reason}`);
        }
        
        // Execute the command
        await command.execute(client, message, args);
        
        // Log command usage
        const location = message.guild 
            ? `${message.guild.name} (${message.guild.id})` 
            : 'DM';
            
        log(`${message.author.tag} used ${command.name} command in ${location}`, 'success');
    } catch (error) {
        console.error(chalk.red('[ERROR] Error executing command:'), error);
        message.channel.send('> ❌ **Error:** An error occurred while executing that command.');
    }
}