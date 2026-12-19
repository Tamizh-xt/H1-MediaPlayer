const { google } = require("googleapis");
const fs = require("fs");
const path = require("path");

// Authenticate Google Drive API
const auth = new google.auth.GoogleAuth({
    keyFile: path.join(__dirname, "credentials.json"),
    scopes: ["https://www.googleapis.com/auth/drive.readonly"],
});

const drive = google.drive({ version: "v3", auth });

// Function to list audio files
async function listAudioFiles() {
    try {
        const response = await drive.files.list({
            q: "mimeType contains 'audio/'", // Fetch only audio files
            fields: "files(id, name)",
        });

        return response.data.files; // Returns list of songs (ID & Name)
    } catch (error) {
        console.error("Error fetching files:", error);
        return [];
    }
}

// Function to stream audio by File ID
async function getAudioStream(fileId) {
    try {
        const response = await drive.files.get(
            { fileId, alt: "media" },
            { responseType: "stream" }
        );

        return response.data; // Return file stream
    } catch (error) {
        console.error("Error fetching audio:", error);
        return null;
    }
}

module.exports = { listAudioFiles, getAudioStream };