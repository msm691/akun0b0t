const { Events, ChannelType, PermissionFlagsBits } = require('discord.js');
const db = require('../utils/db');

module.exports = {
    name: Events.VoiceStateUpdate,
    async execute(oldState, newState) {
        const guild = newState.guild;
        const config = await db.getGuildConfig(guild.id);

        // Si le système n'est pas activé, on arrête
        if (!config.tempVoiceChannel) return;

        // --- 1. CRÉATION (Join) ---
        // Si l'utilisateur rejoint le salon "Hub"
        if (newState.channelId === config.tempVoiceChannel) {
            try {
                // On crée le salon perso
                const voiceChannel = await guild.channels.create({
                    name: `Salon de ${newState.member.user.username}`,
                    type: ChannelType.GuildVoice,
                    parent: newState.channel.parent, // Même catégorie
                    permissionOverwrites: [
                        {
                            id: newState.member.id,
                            allow: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.MoveMembers] // On lui donne le pouvoir
                        }
                    ]
                });

                // On déplace le membre dedans
                await newState.setChannel(voiceChannel);

            } catch (error) {
                console.error("Erreur TempVoice:", error);
            }
        }

        // --- 2. SUPPRESSION (Leave) ---
        // Si l'utilisateur quitte un salon
        if (oldState.channel) {
            // On vérifie que ce n'est PAS le hub, et que le salon est vide
            if (oldState.channelId !== config.tempVoiceChannel && oldState.channel.members.size === 0) {
                // On vérifie si c'est un salon temporaire (par le nom, ou la catégorie)
                // Ici on supprime si c'est dans la même catégorie que le Hub pour éviter de supprimer les salons permanents
                const hubChannel = guild.channels.cache.get(config.tempVoiceChannel);
                if (hubChannel && oldState.channel.parentId === hubChannel.parentId) {
                    try {
                        await oldState.channel.delete();
                    } catch (e) {}
                }
            }
        }
    }
};