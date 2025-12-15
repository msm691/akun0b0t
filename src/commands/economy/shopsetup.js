const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');
const economyDb = require('../../utils/economyDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('shopsetup')
        .setDescription('Gérer le magasin du serveur.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub => 
            sub.setName('add')
                .setDescription('Ajouter un objet au shop')
                .addStringOption(o => o.setName('nom').setDescription('Nom de l\'objet').setRequired(true))
                .addIntegerOption(o => o.setName('prix').setDescription('Prix de l\'objet').setRequired(true))
                .addRoleOption(o => o.setName('role').setDescription('Rôle donné à l\'achat (Optionnel)'))
                .addStringOption(o => o.setName('desc').setDescription('Description (Optionnel)')))
        .addSubcommand(sub => 
            sub.setName('remove')
                .setDescription('Retirer un objet du shop')
                .addStringOption(o => o.setName('nom').setDescription('Nom exact de l\'objet').setRequired(true))),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const name = interaction.options.getString('nom');

        if (sub === 'add') {
            const price = interaction.options.getInteger('prix');
            const role = interaction.options.getRole('role');
            const desc = interaction.options.getString('desc') || 'Aucune description';

            // Vérification si l'objet existe déjà
            const existing = economyDb.getItem(interaction.guildId, name);
            if (existing) return interaction.reply({ content: '❌ Un objet porte déjà ce nom.', flags: MessageFlags.Ephemeral });

            // Création
            economyDb.createShopItem(interaction.guildId, name, price, role ? role.id : null, desc);
            await interaction.reply(`✅ Objet **${name}** ajouté au shop pour **${price}** crédits.`);
        }

        if (sub === 'remove') {
            const success = economyDb.deleteShopItem(interaction.guildId, name);
            if (success) await interaction.reply(`🗑️ Objet **${name}** retiré du shop.`);
            else await interaction.reply({ content: '❌ Objet introuvable.', flags: MessageFlags.Ephemeral });
        }
    }
};