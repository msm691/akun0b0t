const { SlashCommandBuilder, PermissionFlagsBits, ChannelType, PermissionOverwrites, MessageFlags } = require('discord.js');
const db = require('../../utils/db');

module.exports = {
    premiumOnly: true, // PROTECTION PREMIUM
    data: new SlashCommandBuilder()
        .setName('serverstats')
        .setDescription('Gère les compteurs de statistiques du serveur (Premium).')
        .addSubcommand(sub => 
            sub.setName('setup')
                .setDescription('Crée la catégorie et les salons de stats.'))
        .addSubcommand(sub => 
            sub.setName('remove')
                .setDescription('Supprime les salons de stats.')),

    async execute(interaction) {
        const sub = interaction.options.getSubcommand();
        const guild = interaction.guild;

        // --- SETUP ---
        if (sub === 'setup') {
            await interaction.deferReply();

            try {
                // 1. Création de la catégorie tout en haut (position 0)
                const category = await guild.channels.create({
                    name: '📊 STATISTIQUES',
                    type: ChannelType.GuildCategory,
                    position: 0,
                    permissionOverwrites: [
                        {
                            id: guild.id,
                            deny: [PermissionFlagsBits.Connect], // Personne ne peut se connecter
                            allow: [PermissionFlagsBits.ViewChannel]
                        }
                    ]
                });

                // 2. Création des salons (Vocal pour que ce soit joli, mais verrouillé)
                // Note: On met des noms temporaires, la boucle fera la mise à jour
                const memberChannel = await guild.channels.create({
                    name: `👥 Membres: ${guild.memberCount}`,
                    type: ChannelType.GuildVoice,
                    parent: category.id,
                    permissionOverwrites: [{ id: guild.id, deny: [PermissionFlagsBits.Connect] }]
                });

                // Calcul vocal initial
                const voiceCount = guild.members.cache.filter(m => m.voice.channel).size;
                const voiceChannel = await guild.channels.create({
                    name: `🔊 Vocal: ${voiceCount}`,
                    type: ChannelType.GuildVoice,
                    parent: category.id,
                    permissionOverwrites: [{ id: guild.id, deny: [PermissionFlagsBits.Connect] }]
                });

                const boostChannel = await guild.channels.create({
                    name: `🚀 Boosts: ${guild.premiumSubscriptionCount || 0}`,
                    type: ChannelType.GuildVoice,
                    parent: category.id,
                    permissionOverwrites: [{ id: guild.id, deny: [PermissionFlagsBits.Connect] }]
                });

                // 3. Sauvegarde en DB
                await db.updateGuildConfig(guild.id, 'statsCategory', category.id);
                await db.updateGuildConfig(guild.id, 'statsMemberChannel', memberChannel.id);
                await db.updateGuildConfig(guild.id, 'statsVoiceChannel', voiceChannel.id);
                await db.updateGuildConfig(guild.id, 'statsBoostChannel', boostChannel.id);

                await interaction.editReply('✅ **Statistiques installées !**\nElles se mettront à jour automatiquement toutes les 10 minutes.');

            } catch (error) {
                console.error(error);
                await interaction.editReply('❌ Erreur : Je manque de permissions (Gérer les salons ?).');
            }
        }

        // --- REMOVE ---
        if (sub === 'remove') {
            await interaction.deferReply();
            
            const config = await db.getGuildConfig(guild.id);

            // Fonction helper pour supprimer sans crash si déjà supprimé
            const safeDelete = async (id) => {
                if (!id) return;
                const channel = guild.channels.cache.get(id);
                if (channel) await channel.delete().catch(() => {});
            };

            await safeDelete(config.statsMemberChannel);
            await safeDelete(config.statsVoiceChannel);
            await safeDelete(config.statsBoostChannel);
            await safeDelete(config.statsCategory);

            // Nettoyage DB
            await db.updateGuildConfig(guild.id, 'statsCategory', null);
            await db.updateGuildConfig(guild.id, 'statsMemberChannel', null);
            await db.updateGuildConfig(guild.id, 'statsVoiceChannel', null);
            await db.updateGuildConfig(guild.id, 'statsBoostChannel', null);

            await interaction.editReply('🗑️ **Statistiques supprimées.**');
        }
    }
};