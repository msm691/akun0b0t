const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setwelcome')
        .setDescription('Configure le système de bienvenue (Salon et/ou Rôle auto).')
        .addChannelOption(option => 
            option.setName('channel')
                .setDescription('Le salon où envoyer les messages')
                .addChannelTypes(ChannelType.GuildText))
        .addRoleOption(option => 
            option.setName('role')
                .setDescription('Le rôle à donner automatiquement aux nouveaux'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction) {
        const channel = interaction.options.getChannel('channel');
        const role = interaction.options.getRole('role');
        let replyMsg = "";

        if (!channel && !role) {
            return interaction.reply({ content: '❌ Vous devez spécifier au moins un salon ou un rôle.', ephemeral: true });
        }

        if (channel) {
            await db.updateGuildConfig(interaction.guildId, 'welcomeChannel', channel.id);
            replyMsg += `✅ Messages de bienvenue dans ${channel}.\n`;
        }

        if (role) {
            // Vérification de sécurité pour le rôle
            if (role.position >= interaction.guild.members.me.roles.highest.position) {
                return interaction.reply({ content: '⚠️ Ce rôle est supérieur au mien, je ne pourrai pas le donner !', ephemeral: true });
            }
            if (role.managed) {
                return interaction.reply({ content: '⚠️ Ce rôle est géré par une intégration (bot/boost), je ne peux pas le donner.', ephemeral: true });
            }

            await db.updateGuildConfig(interaction.guildId, 'autoRole', role.id);
            replyMsg += `✅ Rôle automatique défini sur **${role.name}**.\n`;
        }

        await interaction.reply(replyMsg);
    }
};