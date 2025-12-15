const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('dm')
        .setDescription('Envoie un message privé à un utilisateur.')
        .addUserOption(opt => opt.setName('user').setDescription('L\'utilisateur à contacter').setRequired(true))
        .addStringOption(opt => opt.setName('message').setDescription('Le message à envoyer').setRequired(true))
        .addBooleanOption(opt => opt.setName('anonyme').setDescription('Cacher votre pseudo ? (Signé "L\'Administration")'))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers), // Sécurité supplémentaire

    async execute(interaction) {
        const target = interaction.options.getUser('user');
        const message = interaction.options.getString('message');
        const isAnon = interaction.options.getBoolean('anonyme') || false;

        if (target.bot) {
            return interaction.reply({ content: '❌ Je ne peux pas envoyer de MP à un robot.', flags: MessageFlags.Ephemeral });
        }

        const embed = new EmbedBuilder()
            .setDescription(message)
            .setColor('#3498db')
            .setTimestamp();

        if (isAnon) {
            embed.setTitle('📢 Message de l\'Administration');
            embed.setFooter({ text: `Envoyé depuis ${interaction.guild.name}` });
        } else {
            embed.setTitle(`📢 Message de ${interaction.user.username}`);
            embed.setFooter({ text: `Envoyé depuis ${interaction.guild.name}`, iconURL: interaction.user.displayAvatarURL() });
        }

        try {
            await target.send({ embeds: [embed] });
            await interaction.reply({ content: `✅ Message envoyé à **${target.tag}**.`, flags: MessageFlags.Ephemeral });
        } catch (error) {
            console.error(error);
            await interaction.reply({ 
                content: `❌ Impossible d'envoyer le message.\nL'utilisateur a probablement bloqué ses MP ou n'est pas sur le même serveur que moi.`, 
                flags: MessageFlags.Ephemeral 
            });
        }
    }
};