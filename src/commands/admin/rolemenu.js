const { SlashCommandBuilder, PermissionFlagsBits, ButtonBuilder, ActionRowBuilder, ButtonStyle, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rolemenu')
        .setDescription('Crée un message avec un bouton pour obtenir un rôle.')
        .addRoleOption(opt => opt.setName('role').setDescription('Le rôle à donner').setRequired(true))
        .addStringOption(opt => opt.setName('texte').setDescription('Le texte du message'))
        .addStringOption(opt => opt.setName('label').setDescription('Texte du bouton'))
        .addStringOption(opt => opt.setName('emoji').setDescription('Emoji du bouton')),

    async execute(interaction) {
        const role = interaction.options.getRole('role');
        const text = interaction.options.getString('texte') || `Cliquez ci-dessous pour obtenir le rôle **${role.name}** !`;
        const label = interaction.options.getString('label') || role.name;
        const emoji = interaction.options.getString('emoji');

        // Sécurité
        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({ content: '❌ Je ne peux pas donner ce rôle (il est supérieur au mien).', flags: MessageFlags.Ephemeral });
        }

        // Création du bouton avec l'ID du rôle caché dans le customId
        const button = new ButtonBuilder()
            .setCustomId(`rolebtn_${role.id}`) // Astuce : on stocke l'ID ici
            .setLabel(label)
            .setStyle(ButtonStyle.Primary);

        if (emoji) button.setEmoji(emoji);

        const row = new ActionRowBuilder().addComponents(button);

        await interaction.channel.send({ content: text, components: [row] });
        await interaction.reply({ content: '✅ Menu de rôle créé !', flags: MessageFlags.Ephemeral });
    }
};