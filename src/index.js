const { Client, GatewayIntentBits, Collection, Events, MessageFlags, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { canExecute } = require('./utils/permissionManager');
const deployCommands = require('./deploy-commands');
const maintenance = require('./utils/maintenance');
require('dotenv').config();

// ID du salon de logs global (Tour de Contrôle)
const GLOBAL_LOG_CHANNEL = '1443302951685849162';

// --- DÉMARRAGE DU DÉPLOIEMENT ---
(async () => {
    await deployCommands();
})();

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildPresences // <--- AJOUT OBLIGATOIRE POUR LE SYSTÈME DE SOUTIEN (BIO)
    ]
});

// --- CHARGEMENT DU SYSTÈME ANTI-CRASH ---
require('./utils/antiCrash')(client);

client.commands = new Collection();

// --- CHARGEMENT DES COMMANDES ---
const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);

for (const folder of commandFolders) {
    const commandsPath = path.join(foldersPath, folder);
    const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
    for (const file of commandFiles) {
        const filePath = path.join(commandsPath, file);
        const command = require(filePath);
        if ('data' in command && 'execute' in command) {
            command.category = folder;
            client.commands.set(command.data.name, command);
        }
    }
}

// --- ÉVÉNEMENT READY ---
client.once(Events.ClientReady, c => {
    console.log(`✅ ${c.user.tag} est en ligne ! Akuno est prêt.`);
});

// --- CHARGEMENT DES ÉVÉNEMENTS (CORRIGÉ POUR LOGS AVANCÉS) ---
const eventsPath = path.join(__dirname, 'events');
if (fs.existsSync(eventsPath)) {
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
    for (const file of eventFiles) {
        const filePath = path.join(eventsPath, file);
        const event = require(filePath);
        
        // Nouvelle logique pour supporter les fichiers avec .init() (comme loggerMessage.js)
        if (event.init) {
            event.init(client);
        } else if (event.once) {
            client.once(event.name, (...args) => event.execute(...args));
        } else {
            client.on(event.name, (...args) => event.execute(...args));
        }
    }
}

// --- GESTIONNAIRE D'INTERACTIONS ---
client.on(Events.InteractionCreate, async interaction => {
    if (!interaction.isChatInputCommand()) return;

    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    // Vérification Maintenance
    if (maintenance.isMaintenance()) {
        const isOwner = process.env.BOT_OWNER_ID.split(',').includes(interaction.user.id);
        if (!isOwner) {
            return interaction.reply({ 
                content: '⚠️ **Akuno est actuellement en maintenance.**\nVeuillez réessayer plus tard.', 
                flags: MessageFlags.Ephemeral 
            });
        }
    }

    try {
        // 1. Permissions
        const auth = await canExecute(interaction, interaction.commandName);
        if (!auth.allowed) {
            return interaction.reply({ 
                content: `⛔ **Accès Refusé** : ${auth.reason}`, 
                flags: MessageFlags.Ephemeral 
            });
        }

        // 2. Exécution
        await command.execute(interaction);

        // 3. Log Global
        try {
            const logChannel = client.channels.cache.get(GLOBAL_LOG_CHANNEL);
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setTitle(`⚡ Commande : /${interaction.commandName}`)
                    .setColor('#00d2ff')
                    .addFields(
                        { name: '👤 Utilisateur', value: `${interaction.user.tag} (\`${interaction.user.id}\`)`, inline: true },
                        { name: '🌍 Serveur', value: `${interaction.guild.name} (\`${interaction.guild.id}\`)`, inline: true },
                        { name: '📺 Salon', value: `<#${interaction.channelId}>`, inline: true }
                    )
                    .setTimestamp()
                    .setFooter({ text: 'Akuno Global Logs', iconURL: interaction.user.displayAvatarURL() });
                
                logChannel.send({ embeds: [logEmbed] }).catch(() => {});
            }
        } catch (e) {}

    } catch (error) {
        console.error(`Erreur commande ${interaction.commandName}:`, error);
        try {
            if (interaction.replied || interaction.deferred) {
                await interaction.followUp({ content: 'Une erreur interne est survenue.', flags: MessageFlags.Ephemeral }).catch(() => {});
            } else {
                await interaction.reply({ content: 'Une erreur interne est survenue.', flags: MessageFlags.Ephemeral }).catch(() => {});
            }
        } catch (e) {}
    }
});

client.login(process.env.TOKEN);