const { app, BrowserWindow,ipcMain } = require('electron');
const path = require('path')
const extractMetadata = require('./extractMetadata');

const express = require("express");
const fs = require("fs");
const { getAudioStream, listAudioFiles } = require("./googleDrive");

const CACHE_DIR = path.join('C:','Users','Public','My Music','H1','cache');


// Create cache folder if it doesn't exist
if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR,{
        recursive:true
    });
}

// Create Express server for audio streaming
const server = express();
const PORT = 3000;

// Serve cached and streamed songs
server.get("/stream/:fileId/:fileName", async (req, res) => {
    const { fileId, fileName } = req.params;
    const cachedFilePath = path.join(CACHE_DIR, fileName);

    // Check if file exists in cache
    if (fs.existsSync(cachedFilePath)) {
        console.log("Playing from cache:", fileName);

        // Support for byte-range requests (seeking)
        const stat = fs.statSync(cachedFilePath);
        const fileSize = stat.size;
        const range = req.headers.range;

        if (range) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

            if (start >= fileSize) {
                res.status(416).send("Requested range not satisfiable");
                return;
            }

            res.writeHead(206, {
                "Content-Range": `bytes ${start}-${end}/${fileSize}`,
                "Accept-Ranges": "bytes",
                "Content-Length": end - start + 1,
                "Content-Type": "audio/mpeg",
            });

            const fileStream = fs.createReadStream(cachedFilePath, { start, end });
            fileStream.pipe(res);
        } else {
            res.writeHead(200, {
                "Content-Length": fileSize,
                "Content-Type": "audio/mpeg",
            });
            fs.createReadStream(cachedFilePath).pipe(res);
        }
        return;
    }

    // Stream and cache the file
    console.log("Downloading and caching:", fileName);
    const stream = await getAudioStream(fileId);

    if (stream) {
        // Create a write stream to cache the file
        const writeStream = fs.createWriteStream(cachedFilePath);

        // Pipe the download stream to the cache file
        stream.pipe(writeStream);

        // Wait for the file to finish downloading
        writeStream.on("finish", () => {
            console.log("File cached successfully:", fileName);

            // Now stream the cached file with byte-range support
            const stat = fs.statSync(cachedFilePath);
            const fileSize = stat.size;
            const range = req.headers.range;

            if (range) {
                const parts = range.replace(/bytes=/, "").split("-");
                const start = parseInt(parts[0], 10);
                const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

                if (start >= fileSize) {
                    res.status(416).send("Requested range not satisfiable");
                    return;
                }

                res.writeHead(206, {
                    "Content-Range": `bytes ${start}-${end}/${fileSize}`,
                    "Accept-Ranges": "bytes",
                    "Content-Length": end - start + 1,
                    "Content-Type": "audio/mpeg",
                });

                const fileStream = fs.createReadStream(cachedFilePath, { start, end });
                fileStream.pipe(res);
            } else {
                res.writeHead(200, {
                    "Content-Length": fileSize,
                    "Content-Type": "audio/mpeg",
                });
                fs.createReadStream(cachedFilePath).pipe(res);
            }
        });

        // Handle errors during download
        writeStream.on("error", (err) => {
            console.error("Error caching file:", err);
            res.status(500).send("Error caching file.");
        });
    } else {
        res.status(500).send("Streaming error.");
    }
});

// Start Express server
server.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

const createWindow = () => {
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    icon:"icon.png",
    autoHideMenuBar: true,
	     webPreferences: { // Optional security
            nodeIntegration: true, // Enable Node.js in renderer
            contextIsolation: false
        },
  });
  win.loadFile(path.join(__dirname,'index.html'));
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('extract-metadata', async (event, filePath) => {
  return await extractMetadata(filePath); // Call the external function and return the result
});

// Fetch songs from Google Drive
ipcMain.handle("get-songs", async () => {
  return await listAudioFiles();
});

