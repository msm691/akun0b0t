const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { computeMemberLevel } = require('../../utils/permissionManager');
const db = require('../../utils/db');
const warnSystem = require('../../utils/warnSystem');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('userinfo')
        .setDescription('Affiche les informations d\'un utilisateur.')
        .addUserOption(option => 
            option.setName('membre')
                .setDescription('Le membre cible')),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre') || interaction.user;
        const member = interaction.guild.members.cache.get(targetUser.id);
        
        const config = await db.getGuildConfig(interaction.guildId);
        const level = member ? await computeMemberLevel(member, config) : 0;
        const warns = warnSystem.getWarnings(interaction.guildId, targetUser.id).length;

        const embed = new EmbedBuilder()
            .setAuthor({ name: targetUser.tag, iconURL: targetUser.displayAvatarURL() })
            .setThumbnail(targetUser.displayAvatarURL({ dynamic: true, size: 512 }))
            .setColor(member ? member.displayHexColor : '#99AAB5')
            .addFields(
                { name: '🆔 ID', value: targetUser.id, inline: true },
                { name: '📅 Création', value: `<t:${Math.floor(targetUser.createdTimestamp / 1000)}:R>`, inline: true },
            );

        if (member) {
            embed.addFields(
                { name: '📥 Rejoint le', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true },
                { name: '🛡️ Niveau Perm', value: `${level}`, inline: true },
                { name: '⚠️ Warnings', value: `${warns}`, inline: true },
                { name: '🔖 Rôles', value: member.roles.cache.filter(r => r.name !== '@everyone').map(r => r).join(' ') || 'Aucun' }
            );
        } else {
            embed.setDescription('⚠️ Cet utilisateur n\'est plus sur le serveur.');
        }

        await interaction.reply({ embeds: [embed] });
    }
};