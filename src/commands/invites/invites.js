const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const inviteDb = require('../../utils/inviteDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('invites')
        .setDescription('Affiche le nombre d\'invitations d\'un membre.')
        .addUserOption(opt => opt.setName('membre').setDescription('Le membre (laisser vide pour voir les vôtres)')),

    async execute(interaction) {
        const target = interaction.options.getUser('membre') || interaction.user;
        
        // Récupération depuis la DB
        const count = inviteDb.getInvites(interaction.guildId, target.id);

        const embed = new EmbedBuilder()
            .setAuthor({ name: target.username, iconURL: target.displayAvatarURL() })
            .setColor('#00ff00')
            .setDescription(`💌 **${target.tag}** a invité **${count}** membre(s) sur le serveur.`);

        await interaction.reply({ embeds: [embed] });
    }
};