const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, MessageFlags } = require('discord.js');
const levelDb = require('../../utils/levelDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rolereward')
        .setDescription('Configure les rôles récompenses pour les niveaux.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub => 
            sub.setName('add')
                .setDescription('Ajouter une récompense')
                .addIntegerOption(o => o.setName('niveau').setDescription('Niveau requis').setRequired(true))
                .addRoleOption(o => o.setName('role').setDescription('Rôle à donner').setRequired(true)))
        .addSubcommand(sub => 
            sub.setName('remove')
                .setDescription('Supprimer une récompense')
                .addIntegerOption(o => o.setName('niveau').setDescription('Niveau de la récompense à supprimer').setRequired(true)))
        .addSubcommand(sub => 
            sub.setName('list')
                .setDescription('Voir toutes les récompenses configurées')),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();

        if (sub === 'add') {
            const level = interaction.options.getInteger('niveau');
            const role = interaction.options.getRole('role');

            if (role.position >= interaction.guild.members.me.roles.highest.position) {
                return interaction.reply({ content: '❌ Je ne peux pas donner ce rôle (Supérieur au mien).', flags: MessageFlags.Ephemeral });
            }

            levelDb.addReward(interaction.guildId, level, role.id);
            await interaction.reply(`✅ Configuré : Atteindre le **Niveau ${level}** donnera le rôle **${role.name}**.`);
        }

        if (sub === 'remove') {
            const level = interaction.options.getInteger('niveau');
            levelDb.removeReward(interaction.guildId, level);
            await interaction.reply(`🗑️ Récompense du **Niveau ${level}** supprimée.`);
        }

        if (sub === 'list') {
            const rewards = levelDb.getRewards(interaction.guildId);
            if (rewards.length === 0) return interaction.reply({ content: 'Aucune récompense configurée.', flags: MessageFlags.Ephemeral });

            const embed = new EmbedBuilder().setTitle('🎁 Rôles Récompenses').setColor('#E91E63');
            const desc = rewards.map(r => `• **Niveau ${r.level_req}** : <@&${r.role_id}>`).join('\n');
            embed.setDescription(desc);

            await interaction.reply({ embeds: [embed] });
        }
    }
};