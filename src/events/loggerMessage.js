const { Events, EmbedBuilder, AuditLogEvent } = require('discord.js');
const db = require('../utils/db');

module.exports = {
    name: 'loggerMessage', // Nom interne, on s'en fiche un peu
    // On doit enregistrer manuellement les événements ici car ce fichier gère 2 events
    init(client) {
        client.on(Events.MessageDelete, this.onDelete);
        client.on(Events.MessageUpdate, this.onUpdate);
    },

    async onDelete(message) {
        if (!message.guild || message.author?.bot) return;
        const config = await db.getGuildConfig(message.guild.id);
        if (!config.logChannel) return;

        const channel = message.guild.channels.cache.get(config.logChannel);
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setTitle('🗑️ Message Supprimé')
            .setColor('#e74c3c') // Rouge
            .addFields(
                { name: 'Auteur', value: `${message.author.tag} (<@${message.author.id}>)`, inline: true },
                { name: 'Salon', value: `<#${message.channel.id}>`, inline: true },
                { name: 'Contenu', value: message.content ? message.content.slice(0, 1024) : '*Image ou contenu inconnu*', inline: false }
            )
            .setTimestamp();

        if (message.attachments.size > 0) {
            embed.addFields({ name: 'Pièces jointes', value: `${message.attachments.size} fichier(s)` });
        }

        channel.send({ embeds: [embed] }).catch(() => {});
    },

    async onUpdate(oldMessage, newMessage) {
        if (!oldMessage.guild || oldMessage.author?.bot) return;
        if (oldMessage.content === newMessage.content) return; // Ignorer les changements d'embeds
        
        const config = await db.getGuildConfig(oldMessage.guild.id);
        if (!config.logChannel) return;

        const channel = oldMessage.guild.channels.cache.get(config.logChannel);
        if (!channel) return;

        const embed = new EmbedBuilder()
            .setTitle('✏️ Message Modifié')
            .setColor('#f1c40f') // Jaune
            .addFields(
                { name: 'Auteur', value: `<@${oldMessage.author.id}>`, inline: true },
                { name: 'Salon', value: `<#${oldMessage.channel.id}>`, inline: true },
                { name: 'Avant', value: oldMessage.content ? oldMessage.content.slice(0, 1024) : '*Inconnu*', inline: false },
                { name: 'Après', value: newMessage.content ? newMessage.content.slice(0, 1024) : '*Inconnu*', inline: false }
            )
            .setTimestamp();

        channel.send({ embeds: [embed] }).catch(() => {});
    }
};