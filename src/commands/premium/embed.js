const { SlashCommandBuilder, EmbedBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');

module.exports = {
    premiumOnly: true, // Admin & Premium
    data: new SlashCommandBuilder()
        .setName('embed')
        .setDescription('Crée un message embed personnalisé (Premium/Admin).')
        .addStringOption(opt => opt.setName('titre').setDescription('Le titre'))
        .addStringOption(opt => opt.setName('description').setDescription('Le texte principal ( Utilisez \\n pour sauter des lignes )'))
        .addStringOption(opt => opt.setName('couleur').setDescription('Couleur (Hex: #ff0000 ou Nom: Red, Blue...)'))
        .addStringOption(opt => opt.setName('image').setDescription('URL d\'une image'))
        .addStringOption(opt => opt.setName('footer').setDescription('Texte de bas de page'))
        .addChannelOption(opt => opt.setName('salon').setDescription('Où envoyer l\'embed ?').addChannelTypes(ChannelType.GuildText)),

    async execute(interaction) {
        const title = interaction.options.getString('titre');
        const desc = interaction.options.getString('description');
        const color = interaction.options.getString('couleur') || '#2F3136';
        const image = interaction.options.getString('image');
        const footer = interaction.options.getString('footer');
        const channel = interaction.options.getChannel('salon') || interaction.channel;

        if (!title && !desc && !image) {
            return interaction.reply({ content: '❌ Il faut au moins un titre, une description ou une image.', ephemeral: true });
        }

        try {
            const embed = new EmbedBuilder().setColor(color);

            if (title) embed.setTitle(title);
            if (desc) embed.setDescription(desc.replace(/\\n/g, '\n')); // Gère les sauts de ligne
            if (image) embed.setImage(image);
            if (footer) embed.setFooter({ text: footer });

            await channel.send({ embeds: [embed] });
            await interaction.reply({ content: `✅ Embed envoyé dans ${channel}`, ephemeral: true });

        } catch (error) {
            console.error(error);
            await interaction.reply({ content: '❌ Erreur : Couleur invalide ou lien image incorrect.', ephemeral: true });
        }
    }
};