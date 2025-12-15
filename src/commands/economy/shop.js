const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require('discord.js');
const economyDb = require('../../utils/economyDb');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('shop')
        .setDescription('Accéder au magasin et à l\'inventaire.')
        .addSubcommand(sub => sub.setName('list').setDescription('Voir les objets en vente'))
        .addSubcommand(sub => sub.setName('inventory').setDescription('Voir mon inventaire'))
        .addSubcommand(sub => 
            sub.setName('buy')
                .setDescription('Acheter un objet')
                .addStringOption(o => o.setName('nom').setDescription('Nom de l\'objet').setRequired(true))),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const guildId = interaction.guildId;
        const userId = interaction.user.id;
        const config = economyDb.getSettings(guildId);
        const currency = config.currency_symbol;

        // --- LIST ---
        if (sub === 'list') {
            const items = economyDb.getShopItems(guildId);
            if (items.length === 0) return interaction.reply('Le magasin est vide pour le moment.');

            const embed = new EmbedBuilder()
                .setTitle(`🛒 Magasin - ${interaction.guild.name}`)
                .setColor('#2ecc71');

            const desc = items.map(i => {
                const roleText = i.role_id ? ` (+ <@&${i.role_id}>)` : '';
                return `**${i.name}** — ${i.price} ${currency}\n*${i.description}*${roleText}`;
            }).join('\n\n');

            embed.setDescription(desc);
            return interaction.reply({ embeds: [embed] });
        }

        // --- INVENTORY ---
        if (sub === 'inventory') {
            const inv = economyDb.getInventory(userId, guildId);
            if (inv.length === 0) return interaction.reply('Ton sac est vide.');

            const embed = new EmbedBuilder().setTitle('🎒 Ton Inventaire').setColor('#3498db');
            const desc = inv.map(i => `• **${i.item_name}** (x${i.quantity})`).join('\n');
            embed.setDescription(desc);
            return interaction.reply({ embeds: [embed] });
        }

        // --- BUY ---
        if (sub === 'buy') {
            const itemName = interaction.options.getString('nom');
            const item = economyDb.getItem(guildId, itemName);
            const user = economyDb.getUser(userId, guildId);

            if (!item) return interaction.reply({ content: '❌ Objet introuvable.', flags: MessageFlags.Ephemeral });
            if (user.cash < item.price) return interaction.reply({ content: `❌ Pas assez d'argent (Manque ${item.price - user.cash} ${currency}).`, flags: MessageFlags.Ephemeral });

            // Transaction
            economyDb.removeMoney(userId, guildId, item.price);
            economyDb.addToInventory(userId, guildId, item.name);

            // Don du rôle (si configuré)
            if (item.role_id) {
                const role = interaction.guild.roles.cache.get(item.role_id);
                if (role) {
                    try {
                        await interaction.member.roles.add(role);
                    } catch (e) {
                        console.error('Erreur rôle shop:', e);
                        return interaction.reply(`✅ Achat effectué, mais je n'ai pas pu te donner le rôle (Erreur permission).`);
                    }
                }
            }

            return interaction.reply(`🛍️ Tu as acheté **${item.name}** pour **${item.price} ${currency}** !`);
        }
    }
};