const snipes = require('../utils/snipeMap');

module.exports = {
    name: 'messageDelete',
    async execute(message) {
        // On ignore les bots et les messages partiels (non cachés)
        if (message.partial || (message.author && message.author.bot)) return;

        // On enregistre le message pour ce salon spécifique
        snipes.set(message.channel.id, {
            content: message.content,
            author: message.author,
            image: message.attachments.first() ? message.attachments.first().proxyURL : null,
            timestamp: Date.now()
        });
    }
};