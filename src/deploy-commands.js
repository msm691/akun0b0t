const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

module.exports = async () => {
    const commands = [];
    // On pointe vers le dossier src/commands
    const foldersPath = path.join(__dirname, 'commands');
    
    // Petite sécurité
    if (!fs.existsSync(foldersPath)) {
        return console.error("❌ Dossier 'commands' introuvable.");
    }

    const commandFolders = fs.readdirSync(foldersPath);

    for (const folder of commandFolders) {
        const commandsPath = path.join(foldersPath, folder);
        const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
        
        for (const file of commandFiles) {
            const filePath = path.join(commandsPath, file);
            const command = require(filePath);
            if ('data' in command && 'execute' in command) {
                commands.push(command.data.toJSON());
            } else {
                console.log(`[WARN] La commande à ${filePath} est incomplète.`);
            }
        }
    }

    const rest = new REST().setToken(process.env.TOKEN);

    try {
        console.log(`⏳ [AUTO-DEPLOY] Rafraîchissement de ${commands.length} commandes...`);

        const data = await rest.put(
            Routes.applicationCommands(process.env.CLIENT_ID),
            { body: commands },
        );

        console.log(`✅ [AUTO-DEPLOY] Succès : ${data.length} commandes enregistrées.`);
    } catch (error) {
        console.error('❌ [AUTO-DEPLOY] Erreur :', error);
    }
};