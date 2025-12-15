const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const ms = require('ms');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mute')
        .setDescription('Mute temporairement un membre (Timeout).')
        .addUserOption(option => 
            option.setName('membre').setDescription('Le membre à mute').setRequired(true))
        .addStringOption(option => 
            option.setName('duree').setDescription('Durée (ex: 10m, 1h, 1d)').setRequired(true))
        .addStringOption(option => 
            option.setName('raison').setDescription('Raison du mute'))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre');
        const durationStr = interaction.options.getString('duree');
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';
        
        const member = interaction.guild.members.cache.get(targetUser.id);
        if (!member) return interaction.reply({ content: 'Membre introuvable.', ephemeral: true });

        if (!member.moderatable) {
            return interaction.reply({ content: '❌ Impossible de mute ce membre.', ephemeral: true });
        }

        const durationMs = ms(durationStr);
        if (!durationMs || durationMs < 5000 || durationMs > 28 * 24 * 60 * 60 * 1000) {
            return interaction.reply({ content: '❌ Durée invalide (Min 5s, Max 28 jours).', ephemeral: true });
        }

        try {
            await member.timeout(durationMs, reason);
            try {
                await member.send(`Tu as été mute sur **${interaction.guild.name}** pour ${durationStr}.\nRaison : ${reason}`);
            } catch (e) {}

            await interaction.reply(`🤐 **${targetUser.tag}** a été mute pour **${durationStr}**.\n📝 Raison: ${reason}`);
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur lors du mute.', ephemeral: true });
        }
    }
};