const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('derank')
        .setDescription('Retire TOUS les rôles d\'un utilisateur (Reset).')
        .addUserOption(opt => opt.setName('user').setDescription('L\'utilisateur à derank').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const targetUser = interaction.options.getMember('user');

        if (!targetUser) return interaction.reply({ content: '❌ Utilisateur introuvable.', flags: MessageFlags.Ephemeral });

        // --- SÉCURITÉ HIÉRARCHIE ---
        if (interaction.user.id !== interaction.guild.ownerId) {
            // Je ne peux pas derank quelqu'un de plus gradé ou égal à moi
            if (targetUser.roles.highest.position >= interaction.member.roles.highest.position) {
                return interaction.reply({ content: '❌ Vous ne pouvez pas derank un membre supérieur ou égal à vous.', flags: MessageFlags.Ephemeral });
            }
        }
        // ---------------------------

        await interaction.deferReply();

        const botHighRole = interaction.guild.members.me.roles.highest.position;
        
        // On retire tout ce que le BOT a le droit de retirer
        const rolesToRemove = targetUser.roles.cache.filter(role => 
            role.name !== '@everyone' && 
            !role.managed && 
            role.position < botHighRole
        );

        if (rolesToRemove.size === 0) {
            return interaction.editReply('❌ Aucun rôle ne peut être retiré (ils sont soit gérés par Discord, soit supérieurs à moi).');
        }

        try {
            await targetUser.roles.remove(rolesToRemove);
            await interaction.editReply(`📉 **Derank effectué** sur **${targetUser.user.tag}**.\nNombre de rôles retirés : ${rolesToRemove.size}`);
        } catch (error) {
            console.error(error);
            await interaction.editReply('❌ Une erreur est survenue lors du derank.');
        }
    }
};