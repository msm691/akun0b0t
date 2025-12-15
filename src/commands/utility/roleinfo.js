const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('roleinfo')
        .setDescription('Affiche les informations d\'un rôle.')
        .addRoleOption(option => 
            option.setName('role').setDescription('Le rôle à analyser').setRequired(true)),

    async execute(interaction) {
        const role = interaction.options.getRole('role');
        
        const embed = new EmbedBuilder()
            .setTitle(`Info Rôle : ${role.name}`)
            .setColor(role.hexColor)
            .addFields(
                { name: 'ID', value: role.id, inline: true },
                { name: 'Membres', value: `${role.members.size}`, inline: true },
                { name: 'Couleur', value: role.hexColor, inline: true },
                { name: 'Position', value: `${role.position}`, inline: true },
                { name: 'Mentionable', value: role.mentionable ? 'Oui' : 'Non', inline: true },
                { name: 'Date de création', value: `<t:${Math.floor(role.createdTimestamp / 1000)}:d>`, inline: true }
            );

        await interaction.reply({ embeds: [embed] });
    }
};