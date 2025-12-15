const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = {
    premiumOnly: true, // Protection Premium
    data: new SlashCommandBuilder()
        .setName('massrole')
        .setDescription('Ajoute ou retire un rôle à TOUS les membres (Premium).')
        .addSubcommand(sub => 
            sub.setName('add')
                .setDescription('Ajouter un rôle à tout le monde')
                .addRoleOption(opt => opt.setName('role').setDescription('Le rôle').setRequired(true)))
        .addSubcommand(sub => 
            sub.setName('remove')
                .setDescription('Retirer un rôle à tout le monde')
                .addRoleOption(opt => opt.setName('role').setDescription('Le rôle').setRequired(true)))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const role = interaction.options.getRole('role');

        // Sécurité hiérarchie
        if (role.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({ content: '❌ Je ne peux pas gérer ce rôle (il est supérieur au mien).', flags: MessageFlags.Ephemeral });
        }

        // Opération longue -> deferReply
        await interaction.deferReply();

        try {
            const members = await interaction.guild.members.fetch();
            let count = 0;

            if (sub === 'add') {
                for (const [id, member] of members) {
                    if (!member.user.bot && !member.roles.cache.has(role.id)) {
                        await member.roles.add(role).catch(() => {});
                        count++;
                    }
                }
                await interaction.editReply(`✅ Rôle **${role.name}** ajouté à **${count}** membres.`);
            } 
            else if (sub === 'remove') {
                for (const [id, member] of members) {
                    if (!member.user.bot && member.roles.cache.has(role.id)) {
                        await member.roles.remove(role).catch(() => {});
                        count++;
                    }
                }
                await interaction.editReply(`✅ Rôle **${role.name}** retiré de **${count}** membres.`);
            }

        } catch (error) {
            console.error(error);
            await interaction.editReply('Une erreur est survenue pendant l\'opération de masse.');
        }
    }
};