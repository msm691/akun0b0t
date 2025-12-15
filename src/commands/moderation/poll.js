const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('poll')
        .setDescription('Crée un sondage.')
        .addStringOption(opt => opt.setName('question').setDescription('La question').setRequired(true))
        .addStringOption(opt => opt.setName('options').setDescription('Choix séparés par des virgules (ex: Rouge, Bleu, Vert)')),

    async execute(interaction) {
        const question = interaction.options.getString('question');
        const optionsInput = interaction.options.getString('options');
        
        const embed = new EmbedBuilder()
            .setTitle('📊 Sondage')
            .setDescription(`**${question}**`)
            .setColor('#3498db')
            .setTimestamp()
            .setFooter({ text: `Proposé par ${interaction.user.tag}` });

        // Cas 1 : Pas d'options -> Oui / Non
        if (!optionsInput) {
            // CORRECTION ICI : On répond d'abord, puis on fetch le message
            await interaction.reply({ embeds: [embed] });
            const msg = await interaction.fetchReply();
            
            await msg.react('👍');
            await msg.react('👎');
            return;
        }

        // Cas 2 : Options multiples
        const options = optionsInput.split(',').map(o => o.trim()).filter(o => o.length > 0);
        
        if (options.length > 9) {
            return interaction.reply({ content: '❌ Maximum 9 options.', ephemeral: true });
        }

        const emojis = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣'];
        let description = `**${question}**\n\n`;

        options.forEach((opt, index) => {
            description += `${emojis[index]} ${opt}\n`;
        });

        embed.setDescription(description);

        // CORRECTION ICI AUSSI
        await interaction.reply({ embeds: [embed] });
        const msg = await interaction.fetchReply();

        // Ajouter les réactions dans l'ordre
        for (let i = 0; i < options.length; i++) {
            await msg.react(emojis[i]);
        }
    }
};