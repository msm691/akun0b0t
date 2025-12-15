const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription('Affiche l\'avatar d\'un utilisateur.')
        .addUserOption(option => 
            option.setName('membre').setDescription('L\'utilisateur')),

    async execute(interaction) {
        const user = interaction.options.getUser('membre') || interaction.user;
        
        const embed = new EmbedBuilder()
            .setTitle(`Avatar de ${user.tag}`)
            .setImage(user.displayAvatarURL({ dynamic: true, size: 1024 }))
            .setColor('#2F3136');

        await interaction.reply({ embeds: [embed] });
    }
};