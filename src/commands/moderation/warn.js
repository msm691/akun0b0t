const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const warnSystem = require('../../utils/warnSystem');
const { logAction } = require('../../utils/logger');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('warn')
        .setDescription('Avertit un membre.')
        .addUserOption(option => 
            option.setName('membre')
                .setDescription('Le membre à avertir')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('raison')
                .setDescription('La raison de l\'avertissement')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre');
        const reason = interaction.options.getString('raison');
        
        if (targetUser.bot) return interaction.reply({ content: 'Impossible de warn un bot.', ephemeral: true });

        const warn = warnSystem.addWarning(interaction.guildId, targetUser.id, interaction.user.id, reason);
        const count = warnSystem.getWarnings(interaction.guildId, targetUser.id).length;

        try {
            await targetUser.send(`⚠️ Tu as reçu un avertissement sur **${interaction.guild.name}**.\nRaison: ${reason}`);
        } catch (e) {}

        await interaction.reply(`⚠️ **${targetUser.tag}** a été averti (Total: ${count}).\n📝 Raison: ${reason}\n🆔 Warn ID: \`${warn.id}\``);

        await logAction(interaction.guild, 'MODERATION', {
            title: 'Warn',
            target: targetUser.tag,
            targetId: targetUser.id,
            executor: interaction.user.tag,
            reason: reason,
            extra: `Total Warns: ${count} | ID: ${warn.id}`
        });
    }
};