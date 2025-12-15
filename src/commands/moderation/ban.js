const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bannit un utilisateur du serveur.')
        .addUserOption(option => 
            option.setName('membre')
                .setDescription('Le membre à bannir')
                .setRequired(true))
        .addStringOption(option => 
            option.setName('raison')
                .setDescription('Raison du bannissement'))
        .addIntegerOption(option => 
            option.setName('deletedays')
                .setDescription('Jours de messages à supprimer (0-7)')
                .setMinValue(0)
                .setMaxValue(7))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
        
    async execute(interaction) {
        const targetUser = interaction.options.getUser('membre');
        const reason = interaction.options.getString('raison') || 'Aucune raison fournie';
        const deleteDays = interaction.options.getInteger('deletedays') || 0;

        const member = interaction.guild.members.cache.get(targetUser.id);

        if (member) {
            if (!member.bannable) {
                return interaction.reply({ content: '❌ Impossible de bannir ce membre (hiérarchie ou permissions).', ephemeral: true });
            }
            if (interaction.member.roles.highest.position <= member.roles.highest.position && interaction.user.id !== interaction.guild.ownerId) {
                 return interaction.reply({ content: '❌ Tu ne peux pas bannir quelqu\'un avec un rôle égal ou supérieur au tien.', ephemeral: true });
            }
        }

        try {
            try {
                await targetUser.send(`Tu as été banni de **${interaction.guild.name}**\nRaison : ${reason}`);
            } catch (e) {}

            await interaction.guild.members.ban(targetUser, { deleteMessageSeconds: deleteDays * 86400, reason: reason });

            await interaction.reply(`🔨 **${targetUser.tag}** a été banni.\n📝 Raison: ${reason}\n🗑️ Messages supprimés: ${deleteDays}j`);
        } catch (error) {
            console.error(error);
            await interaction.reply({ content: 'Erreur technique lors du bannissement.', ephemeral: true });
        }
    }
};