const util = require('util');

async function extractMetadata(filePath) {
    try {
        const mm = await import('music-metadata');
        const metadata = await mm.parseFile(filePath);
        return metadata;
    } catch (error) {
        console.error("Error reading metadata:", error);
    }
    
}
module.exports = extractMetadata;