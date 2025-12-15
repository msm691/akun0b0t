const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, OAuth2Scopes, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('link')
        .setDescription('Obtenir le lien pour ajouter Akuno à ton serveur.'),

    async execute(interaction) {
        const inviteLink = interaction.client.generateInvite({
            scopes: [OAuth2Scopes.Bot, OAuth2Scopes.ApplicationsCommands],
            permissions: [PermissionFlagsBits.Administrator]
        });

        const embed = new EmbedBuilder()
            .setTitle('🔗 Ajouter Akuno')
            .setDescription('Tu veux ajouter **Akuno**, le bot multifonction ultime ?\nModération, Sécurité, Utilitaires, tout y est !\n\nClique sur le bouton ci-dessous pour l\'ajouter.')
            .setColor('#5865F2')
            .setThumbnail(interaction.client.user.displayAvatarURL());

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setLabel('Inviter Akuno')
                    .setStyle(ButtonStyle.Link)
                    .setURL(inviteLink)
                    .setEmoji('🤖')
            );

        await interaction.reply({ embeds: [embed], components: [row] });
    }
};