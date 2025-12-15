const { EmbedBuilder } = require('discord.js');
const db = require('../utils/db');
const { logAction } = require('../utils/logger');

module.exports = {
    name: 'guildMemberAdd',
    async execute(member) {
        if (member.user.bot) return; // On ignore les bots pour le welcome/role
        
        const config = await db.getGuildConfig(member.guild.id);
        
        // 1. ANTI-JOIN
        if (config.antijoin) {
            try {
                await member.send(`Le serveur **${member.guild.name}** est actuellement verrouillé.`);
            } catch(e) {}
            try {
                await member.kick('Anti-Join Actif');
                return logAction(member.guild, 'SECURITY', {
                    title: 'Anti-Join Trigger',
                    description: `Membre expulsé: ${member.user.tag}`,
                    targetId: member.id,
                    executor: 'AutoSystem'
                });
            } catch (e) {}
            return;
        }

        // 2. BOTBLOCK (Si un bot passe le check du début, ce bloc gère le cas spécifique configuré)
        if (config.botblock && member.user.bot) {
            try {
                await member.kick('Anti-Bot Actif');
            } catch (e) {}
            return;
        }

        // 3. AUTO-ROLE (NOUVEAU)
        if (config.autoRole) {
            const role = member.guild.roles.cache.get(config.autoRole);
            if (role) {
                try {
                    await member.roles.add(role);
                } catch (error) {
                    console.error(`Impossible de donner le rôle auto sur ${member.guild.name}:`, error);
                }
            }
        }

        // 4. MESSAGE DE BIENVENUE
        if (config.welcomeChannel) {
            const channel = member.guild.channels.cache.get(config.welcomeChannel);
            if (channel) {
                const embed = new EmbedBuilder()
                    .setTitle(`Bienvenue ${member.user.username} !`)
                    .setDescription(`Bienvenue sur **${member.guild.name}**.\nNous sommes maintenant ${member.guild.memberCount} membres.`)
                    .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
                    .setColor('#00ff00')
                    .setTimestamp();
                
                channel.send({ content: `<@${member.id}>`, embeds: [embed] }).catch(() => {});
            }
        }
    }
};