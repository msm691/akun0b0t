const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType, ChannelType, MessageFlags } = require('discord.js');
const backupDb = require('../../utils/backupDb');

// Fonction de pause (1000ms = 1 seconde)
// Tu peux augmenter à 2000 si tu veux être ultra prudent, mais 1000 suffit généralement.
const wait = (ms) => new Promise(resolve => setTimeout(resolve, ms));

module.exports = {
    premiumOnly: true,
    data: new SlashCommandBuilder()
        .setName('backup')
        .setDescription('Système de sauvegarde de serveur (Premium).')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub => sub.setName('create').setDescription('Créer une sauvegarde de ce serveur'))
        .addSubcommand(sub => sub.setName('list').setDescription('Lister vos sauvegardes'))
        .addSubcommand(sub => sub.setName('delete').setDescription('Supprimer une sauvegarde').addStringOption(o => o.setName('id').setDescription('ID du backup').setRequired(true)))
        .addSubcommand(sub => sub.setName('load').setDescription('⚠ Charger une sauvegarde (ECRASE CE SERVEUR)').addStringOption(o => o.setName('id').setDescription('ID du backup').setRequired(true))),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();

        // --- CREATE ---
        if (sub === 'create') {
            await interaction.deferReply();
            
            const guild = interaction.guild;
            
            const roles = guild.roles.cache
                .filter(r => !r.managed && r.name !== '@everyone')
                .sort((a, b) => b.position - a.position)
                .map(r => ({
                    name: r.name,
                    color: r.hexColor,
                    permissions: r.permissions.bitfield.toString(),
                    hoist: r.hoist,
                    mentionable: r.mentionable
                }));

            const channels = guild.channels.cache
                .sort((a, b) => a.position - b.position)
                .map(c => ({
                    name: c.name,
                    type: c.type,
                    parent: c.parent ? c.parent.name : null
                }));

            const backupData = { roles, channels };
            const id = backupDb.createBackup(interaction.user.id, guild.name, backupData);

            await interaction.editReply(`✅ **Sauvegarde créée avec succès !**\n🆔 ID: \`${id}\`\nGardez cet ID précieusement.`);
        }

        // --- LIST ---
        if (sub === 'list') {
            const backups = backupDb.getBackups(interaction.user.id);
            if (backups.length === 0) return interaction.reply({ content: 'Vous n\'avez aucune sauvegarde.', flags: MessageFlags.Ephemeral });

            const embed = new EmbedBuilder().setTitle('📂 Vos Sauvegardes').setColor('#FFD700');
            const description = backups.map(b => `• **${b.guild_name}** (\`${b.backup_id}\`)\n   📅 <t:${Math.floor(b.created_at/1000)}:R>`).join('\n\n');
            embed.setDescription(description.slice(0, 4096));

            await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
        }

        // --- DELETE ---
        if (sub === 'delete') {
            const id = interaction.options.getString('id');
            const success = backupDb.deleteBackup(id, interaction.user.id);
            if (success) await interaction.reply({ content: `✅ Sauvegarde \`${id}\` supprimée.`, flags: MessageFlags.Ephemeral });
            else await interaction.reply({ content: '❌ ID introuvable ou ne vous appartient pas.', flags: MessageFlags.Ephemeral });
        }

        // --- LOAD (SECURISE) ---
        if (sub === 'load') {
            if (interaction.user.id !== interaction.guild.ownerId) {
                return interaction.reply({ content: '⛔ Seul le propriétaire du serveur peut charger un backup.', flags: MessageFlags.Ephemeral });
            }

            const id = interaction.options.getString('id');
            const data = backupDb.getBackupData(id);

            if (!data) return interaction.reply({ content: '❌ Sauvegarde introuvable.', flags: MessageFlags.Ephemeral });

            const confirmBtn = new ButtonBuilder().setCustomId('confirm_load').setLabel('CONFIRMER (DANGER)').setStyle(ButtonStyle.Danger);
            const row = new ActionRowBuilder().addComponents(confirmBtn);

            const msg = await interaction.reply({ 
                content: `⚠️ **ATTENTION** : Charger ce backup va **SUPPRIMER** tout le contenu actuel.\nCette action va prendre du temps pour respecter les limites de Discord.\n\nÊtes-vous sûr ?`, 
                components: [row],
                fetchReply: true 
            });

            const collector = msg.createMessageComponentCollector({ componentType: ComponentType.Button, time: 15000 });

            collector.on('collect', async i => {
                if (i.user.id !== interaction.guild.ownerId) return;
                await i.update({ content: '🚀 **Chargement du backup en cours...**\n⏳ Veuillez patienter, cela peut prendre plusieurs minutes.', components: [] });

                try {
                    // 1. Nettoyage (Nuke) avec Délais
                    // On convertit la Collection en Array pour utiliser for...of et await
                    const channelsToDelete = [...interaction.guild.channels.cache.values()];
                    for (const channel of channelsToDelete) {
                        await channel.delete().catch(() => {});
                        await wait(1000); // Pause 1 seconde
                    }

                    const botRolePosition = interaction.guild.members.me.roles.highest.position;
                    const rolesToDelete = [...interaction.guild.roles.cache.values()].filter(r => !r.managed && r.name !== '@everyone' && r.position < botRolePosition);
                    
                    for (const role of rolesToDelete) {
                        await role.delete().catch(() => {});
                        await wait(1000); // Pause 1 seconde
                    }

                    // 2. Restauration Rôles avec Délais
                    for (const roleData of data.roles) {
                        await interaction.guild.roles.create({
                            name: roleData.name,
                            color: roleData.color,
                            permissions: BigInt(roleData.permissions),
                            hoist: roleData.hoist,
                            mentionable: roleData.mentionable
                        }).catch(console.error);
                        await wait(1000); // Pause 1 seconde
                    }

                    // 3. Restauration Salons avec Délais
                    const parentMap = new Map();

                    // Catégories d'abord
                    const categories = data.channels.filter(c => c.type === ChannelType.GuildCategory);
                    for (const cat of categories) {
                        const newCat = await interaction.guild.channels.create({ name: cat.name, type: ChannelType.GuildCategory });
                        parentMap.set(cat.name, newCat.id);
                        await wait(1000); // Pause 1 seconde
                    }

                    // Autres salons
                    const others = data.channels.filter(c => c.type !== ChannelType.GuildCategory);
                    for (const chan of others) {
                        await interaction.guild.channels.create({
                            name: chan.name,
                            type: chan.type,
                            parent: chan.parent ? parentMap.get(chan.parent) : null
                        }).catch(console.error);
                        await wait(1000); // Pause 1 seconde
                    }

                    // Notification finale (DM car le salon d'origine n'existe plus)
                    try {
                        await interaction.user.send(`✅ **Backup chargé avec succès sur ${interaction.guild.name} !**\nOpération terminée en sécurité.`);
                    } catch(e) {}

                } catch (error) {
                    console.error(error);
                }
            });
        }
    }
};