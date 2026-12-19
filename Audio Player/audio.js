const fs = require('fs');
const { webUtils, ipcRenderer } = require('electron');

const audio = document.getElementById('audio');
const playpauseButton = document.getElementById('playpause');
const prevButton = document.getElementById('prev');
const nextButton = document.getElementById('next');
const slider = document.getElementById('slider');
const fileInput = document.getElementById('fileInput');
const folderInput = document.getElementById('folderInput');
const playlist = document.getElementById('playlist');
const trackNameDisplay = document.getElementById('trackName');
const wave = document.getElementById('wave');
const currentTimeDisplay = document.getElementById('currentTime');
const totalDurationDisplay = document.getElementById('totalDuration');

const replayButton = document.getElementById('replay');
const loopCheckbox = document.getElementById('loop');
const volumeSlider = document.getElementById('volumeSlider');
const muteButton = document.getElementById('muteButton');
const searchBar = document.getElementById('searchBar');
const shuffle = document.getElementById('shuffle');
const historyButton = document.getElementById('historyButton');
const panel = document.getElementById('hpanel');
const historyList = document.getElementById('historyList');
const clearHistoryButton = document.getElementById('clearHistory');
const infoButton = document.getElementById('info');
const closeButton = document.getElementById('close');
const favButton = document.getElementById('fav');
const showButton = document.getElementById('showf');
const recc = document.getElementById('rlist');

let audioFiles = JSON.parse(localStorage.getItem('audioFiles')) || [];
let history = JSON.parse(localStorage.getItem('playHistory')) || [];
let fav = JSON.parse(localStorage.getItem('fav')) || [];
let temp = JSON.parse(localStorage.getItem('temp')) || [];
let playedIndex = new Set();
let streamFiles = [];
let currentIndex = -1;

let isPlaying = false;
let historyPlay = false;
let isLooping = false;
let isMuted = false;
let isShuffling = false;
let popup = false;
let infop = false;
let menupop = false;
let favv = false;
let isStreaming = false;

document.getElementById('fav').style.pointerEvents = 'none';
document.getElementById('fav').style.opacity = '0.6';

loadPlaylist();

document.getElementById('menu').addEventListener('click', () => {
    if (menupop) {
        document.getElementById('cmenu').style.visibility = 'hidden';
        menupop = false;
    } else {
        document.getElementById('cmenu').style.visibility = 'visible';
        menupop = true;
        const trackIndex2 = temp.indexOf(audioFiles[currentIndex].path);
        if (trackIndex2 !== -1) {
            document.getElementById('fav').textContent = 'Remove';
        } else {
            document.getElementById('fav').textContent = '+ Favorities';
        }
    }
});

infoButton.addEventListener('click', () => {
    if (!isStreaming) {
        document.getElementById('refresh').style.opacity = '0';
        document.getElementById('refresh').style.pointerEvents = 'none';
    }
    metadata();

    function metadata() {
        if (infop) {
            document.getElementById('car').style.visibility = 'hidden';
            document.getElementById('blur').classList.remove('blur');
            document.getElementById('cmenu').style.visibility = 'hidden';
            infop = false;
        } else {
            document.getElementById('car').style.visibility = 'visible';
            document.getElementById('cmenu').style.visibility = 'hidden';
            document.getElementById('blur').classList.add('blur');
            infop = true;
        }
    }
});

closeButton.addEventListener('click', () => {
    document.getElementById('car').style.visibility = 'hidden';
    document.getElementById('blur').classList.remove('blur');
    infop = false;
    menupop = false;
});

document.getElementById('rec').addEventListener('click', () => {
    document.getElementById('recom').style.visibility = 'visible';
    document.getElementById('cmenu').style.visibility = 'hidden';
    document.getElementById('blur').classList.add('blur');
    menupop = false;
});
document.getElementById('rclose').addEventListener('click', () => {
    document.getElementById('recom').style.visibility = 'hidden';
    document.getElementById('blur').classList.remove('blur');
});

document.getElementById('hclose').addEventListener('click', () => {
    document.getElementById('his').style.visibility = 'hidden';
    document.getElementById('blur').classList.remove('blur');
});

historyButton.addEventListener('click', () => {
    document.getElementById('his').style.visibility = 'visible';
    document.getElementById('cmenu').style.visibility = 'hidden';
    document.getElementById('blur').classList.add('blur');
    menupop = false;
    document.getElementById('hlist').innerHTML = ''; // Clear previous list
    history.forEach(track => {
        const li = document.createElement('div');
        const tr = track.replace(/^.*[\\\/]/, '');
        li.innerHTML = `
            <div class="rc"">
            <div class="rt">${tr}</div>
            </div>`; // Display track name
        li.addEventListener('click', () => {
            historyPlay = true;
            document.getElementById('fav').style.pointerEvents = 'none';
            document.getElementById('fav').style.opacity = '0.6';
            playAudio(track, tr);
            if (track.includes('cache')) {
                const filePath = `C:/Users/Public/My Music/H1/cache/${tr}`; // Get the file path
                extract(filePath);
                getartist(filePath);
            }
            getartist(track);
        });
        document.getElementById('hlist').appendChild(li);
    });
});

// Clear history
clearHistoryButton.addEventListener('click', () => {
    history = []; // Clear the history array
    localStorage.removeItem('playHistory'); // Remove from local storage
    document.getElementById('hlist').innerHTML = ''; // Clear the displayed history
});

//volume
volumeSlider.addEventListener('input', () => {
    audio.volume = volumeSlider.value;
});

muteButton.addEventListener('click', () => {
    isMuted = !isMuted;
    audio.muted = isMuted;
    muteButton.textContent = isMuted ? 'Unmute' : 'Mute';
});

// Load audio file from input
fileInput.addEventListener('change', (event) => {
    const files = Array.from(event.target.files);
    audioFiles = files.map(file => ({
        name: file.name,
        path: webUtils.getPathForFile(file)
    }));
    localStorage.setItem('audioFiles', JSON.stringify(audioFiles)); // Save to local storage
    loadPlaylist();
});

// Load audio files from folder
folderInput.addEventListener('change', (event) => {
    const files = Array.from(event.target.files);
    recc.innerHTML = '';
    audioFiles = files
        .filter(file => file.type.startsWith('audio/')) // Filter for audio files only
        .map(file => ({
            name: file.name,
            path: webUtils.getPathForFile(file)
        }));
    localStorage.setItem('audioFiles', JSON.stringify(audioFiles)); // Save to local storage
    loadPlaylist();
});

// Load playlist
function loadPlaylist() {
    playlist.innerHTML = '';
    audioFiles.forEach((file, index) => {
        const li = document.createElement('li');
        li.textContent = file.name; // Show the actual file name
        li.dataset.index = index;
        li.addEventListener('click', () => {
            currentIndex = index;
            favON();
            isPlaying = true;
            historyPlay = false;
            menupop = false;
            playAudio(audioFiles[currentIndex].path, audioFiles[currentIndex].name);
            getartist(audioFiles[currentIndex].path);
        });
        playlist.appendChild(li);
    });
}

function favON() {
    document.getElementById('cmenu').style.visibility = 'hidden';
    document.getElementById('fav').style.pointerEvents = 'all';
    document.getElementById('fav').style.opacity = '1';
    if (audioFiles[currentIndex]) {
        const isFav = temp.indexOf(audioFiles[currentIndex].path) !== -1;
        document.getElementById('fav').textContent = isFav ? 'Remove' : '+ Favouritie';
    }
}

//search
searchBar.addEventListener('input', () => {
    const searchTerm = searchBar.value.toLowerCase();
    const items = playlist.getElementsByTagName('li');

    Array.from(items).forEach(item => {
        const itemText = item.textContent.toLowerCase();
        if (itemText.includes(searchTerm)) {
            item.style.display = '';
        } else {
            item.style.display = 'none';
        }
    });
});


shuffle.addEventListener('click', () => {
    isShuffling = shuffle.checked;
});

function addHistory(src, name) {
    if ((src).includes("http:")) {
        const filePath = `file://C:/Users/Public/My Music/H1/cache/${name}`; // Get the file path
        const trackIndex = history.indexOf(filePath);
        if (trackIndex !== -1) {
            history.splice(trackIndex, 1);
        }
        history.push(filePath);
        localStorage.setItem('playHistory', JSON.stringify(history));
    } else {
        const trackIndex = history.indexOf(src);
        if (trackIndex !== -1) {
            history.splice(trackIndex, 1);
        }
        history.push(src);
        localStorage.setItem('playHistory', JSON.stringify(history));
    } // Add to history
    localStorage.setItem('playHistory', JSON.stringify(history));
}

// Play audio
function playAudio(src, name) {
    audio.src = src;
    slider.value = 0
    wave.classList.add('loader');
    playpauseButton.textContent = 'Pause';
    audio.play();
    trackNameDisplay.textContent = 'Loading';
    audio.addEventListener('canplay', () => {
        const temp = name.split('.').slice(0, -1).join('.');
        trackNameDisplay.textContent = temp;
    });
    if (!historyPlay) {
        addHistory(src, name);
        playedIndex.add(currentIndex);
    }
    if (!isStreaming) {
        const filePath = src; // Get the file path
        extract(filePath);
        if ((src).includes("http:")) {
            const filePath = `C:/Users/Public/My Music/H1/cache/${name}`; // Get the file path
            extract(filePath);
        }
    } else {
        const filePath = `C:/Users/Public/My Music/H1/cache/${name}`; // Get the file path
        extract(filePath);
        document.getElementById('refresh').style.opacity = '1';
        document.getElementById('refresh').style.pointerEvents = 'all';
        document.getElementById('refresh').addEventListener('click', () => {

            const filePath = `C:/Users/Public/My Music/H1/cache/${name}`; // Get the file path
            extract(filePath);
        });

    }
    currentTimeDisplay.textContent = '0:00';
    totalDurationDisplay.textContent = '0:00';
    audio.addEventListener('loadedmetadata', () => {
        totalDurationDisplay.textContent = formatTime(audio.duration);
    });
}

// Play button
playpauseButton.addEventListener('click', () => {
    if (audio.paused && !isPlaying) {
        audio.play();
        isPlaying = true;
        wave.classList.add('loader');
        playpauseButton.textContent = 'Pause';
    } else {
        audio.pause();
        isPlaying = false;
        wave.classList.remove('loader');
        playpauseButton.textContent = 'Play';
    }
});


// Previous button
prevButton.addEventListener('click', () => {
    if (isShuffling) {
        currentIndex = getRandomIndex();
        playAudio(audioFiles[currentIndex].path, audioFiles[currentIndex].name);
        getartist(audioFiles[currentIndex].path);
    } else if (currentIndex > 0) {
        currentIndex--;
        playAudio(audioFiles[currentIndex].path, audioFiles[currentIndex].name);
        getartist(audioFiles[currentIndex].path);
    }
});


function getRandomIndex() {
    let index;
    if (playedIndex.size === audioFiles.length) {
        playedIndex.clear();
    }
    do {
        index = Math.floor(Math.random() * audioFiles.length);
    } while (playedIndex.has(index));
    playedIndex.add(index);
    return index;
}


// Next button
nextButton.addEventListener('click', () => {
    if (isShuffling) {
        currentIndex = getRandomIndex();
        playAudio(audioFiles[currentIndex].path, audioFiles[currentIndex].name);
        getartist(audioFiles[currentIndex].path);
    } else if (currentIndex < audioFiles.length - 1) {
        currentIndex++;
        playAudio(audioFiles[currentIndex].path, audioFiles[currentIndex].name);
        getartist(audioFiles[currentIndex].path);
    }
});

replayButton.addEventListener('click', () => {
    audio.currentTime = 0;
    audio.play();
    isPlaying = true;
    playpauseButton.textContent = 'Pause';
});

loopCheckbox.addEventListener('click', () => {
    isLooping = loopCheckbox.checked;
});

// Update slider
audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
        slider.value = audio.currentTime * (100 / audio.duration);
        currentTimeDisplay.textContent = formatTime(audio.currentTime);
    }
});

// Seek audio
slider.addEventListener('input', () => {
    audio.currentTime = (slider.value / 100) * audio.duration;
});

// Handle audio end
audio.addEventListener('ended', () => {
    if (isLooping) {
        audio.currentTime = 0;
        audio.play();
    } else if (!isLooping && isShuffling) {
        currentIndex = getRandomIndex();
        playAudio(audioFiles[currentIndex].path, audioFiles[currentIndex].name);
        getartist(audioFiles[currentIndex].path);
    } else if (currentIndex < audioFiles.length - 1) {
        currentIndex++;
        playAudio(audioFiles[currentIndex].path, audioFiles[currentIndex].name);
        getartist(audioFiles[currentIndex].path);
    }
    currentTimeDisplay.textContent = '0:00'
});

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? '0':''}${secs}`;
}

function extract(filePath) {

    // Request metadata extraction from the main process
    ipcRenderer.invoke('extract-metadata', filePath).then((metadata) => {
        if (metadata.error) {
            alert("Failed to extract metadata.");
            return;
        }

        document.getElementById('meta1').textContent = metadata.common.title || 'N/A';
        document.getElementById('meta2').textContent = metadata.common.artist || 'N/A';
        document.getElementById('meta3').textContent = metadata.common.album || 'N/A';
        document.getElementById('meta4').textContent = metadata.common.year || 'N/A';
        document.getElementById('meta5').textContent = formatDuration(metadata.format.duration);
        document.getElementById('meta6').textContent = metadata.format.container || 'N/A';
        document.getElementById('meta7').textContent = metadata.format.lossless || 'false';
        document.getElementById('meta8').textContent = formatSize(filePath) + ' Mb' || 'N/A';
        document.getElementById('meta9').textContent = formatBitrate(metadata.format.duration, filePath) + ' Kbps' || 'N/A';
        document.getElementById('meta10').textContent = (metadata.format.bitrate / 1024).toFixed(0) + ' Kbps' || 'N/A';


        // Display cover art (if available)
        const playerAlbumArt = document.getElementById('playerAlbumArt');
        if (metadata.common.picture && metadata.common.picture.length > 0) {
            const picture = metadata.common.picture[0];
            const base64Image = `data:${picture.format};base64,${Buffer.from(
          picture.data
        ).toString('base64')}`;
            document.getElementById('albumArt').src = base64Image;
            document.getElementById('albumArt').style.display = 'inline-block';
            if (playerAlbumArt) {
                playerAlbumArt.src = base64Image;
            }
        } else {
            document.getElementById('albumArt').style.color = 'black';
            document.getElementById('albumArt').src = '../Icon.jpg';
            if (playerAlbumArt) {
                playerAlbumArt.src = '../Icon.jpg';
            }
        }
    });
}

function formatSize(filePath) {
    const filesize = fs.statSync(filePath);
    const size = filesize.size / 1024 / 1024;
    return size.toFixed(2);
}

function formatBitrate(seconds, path) {
    const duration = seconds;
    file = fs.statSync(path);
    const final = (file.size * 8) / (duration * 1000);
    return final.toFixed(0);
}

// Helper function to format duration
function formatDuration(seconds) {
    if (!seconds) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
}

favButton.addEventListener('click', () => {
    const trackIndex = temp.indexOf(audioFiles[currentIndex].path);
    if (trackIndex !== -1) {
        document.getElementById('cmenu').style.visibility = 'hidden';
        temp.splice(trackIndex, 1);
        fav.splice(trackIndex, 1);
        localStorage.setItem('fav', JSON.stringify(fav));
        localStorage.setItem('temp', JSON.stringify(temp));
        loadPlaylist();
        document.getElementById('fav').textContent = '+ Favouritie';
        if (favv) { document.getElementById('fav').style.opacity = '0.6'; }
        menupop = false;
    } else {
        fav.push(audioFiles[currentIndex]);
        temp.push(audioFiles[currentIndex].path);
        localStorage.setItem('fav', JSON.stringify(fav));
        localStorage.setItem('temp', JSON.stringify(temp));
        document.getElementById('cmenu').style.visibility = 'hidden';
        menupop = false;
    }

});


showButton.addEventListener('click', () => {
    document.getElementById('fav').style.pointerEvents = 'none';
    document.getElementById('rlist').innerHTML = '';
    if (!favv) {
        if (!favv && isStreaming) {
            document.getElementById('stream').textContent = 'Stream';
            document.getElementById('pr').classList.remove('pr1');
            isStreaming = false;
        }
        audioFiles = fav;
        loadPlaylist();
        showButton.textContent = 'Folder';
        document.getElementById('fav').style.opacity = '0.6';
        document.getElementById('pr').textContent = 'Favourities';
        document.getElementById('cmenu').style.visibility = 'hidden';
        document.getElementById('clearfav').style.visibility = "visible";
        document.getElementById('file').style.visibility = "hidden";
        document.getElementById('folder').style.visibility = "hidden";
        menupop = false;
        favv = true;
    } else {
        audioFiles = JSON.parse(localStorage.getItem('audioFiles')) || [];
        loadPlaylist();
        showButton.textContent = 'Favourities';
        document.getElementById('fav').style.opacity = '0.6';
        document.getElementById('fav').style.pointerEvents = 'none';
        if (!isPlaying && !historyPlay) {
            document.getElementById('fav').style.opacity = "0.6";
            document.getElementById('fav').style.pointerEvents = 'none';
        }
        document.getElementById('pr').textContent = 'Playlist';
        document.getElementById('cmenu').style.visibility = 'hidden';
        document.getElementById('clearfav').style.visibility = "hidden";
        document.getElementById('file').style.visibility = "visible";
        document.getElementById('folder').style.visibility = "visible";
        menupop = false;
        favv = false;
    }
});

document.getElementById('clearfav').addEventListener('click', () => {
    fav = []; // Clear the history array
    localStorage.removeItem('fav'); // Remove from local storage
    playlist.innerHTML = '';
    temp = []; // Clear the history array
    localStorage.removeItem('temp'); // Clear the displayed history
});

function getartist(filePath) {

    // Request metadata extraction from the main process
    ipcRenderer.invoke('extract-metadata', filePath).then((metadata) => {
        if (metadata.error) {
            alert("Failed to extract metadata.");
            return;
        }
        let words;
        let artistname = metadata.common.artist;
        if (artistname.includes(",")) {
            words = artistname.split(`, `);
        } else if (artistname.includes("&")) {
            words = artistname.split(` & `);
        } else if (artistname.includes("-")) {
            words = artistname.split(`-`);
        } else {
            words = artistname.split(`/ `);
        }
        recommend(words);
    });
}

function recommend(artist) {
    recc.innerHTML = '';
    for (let i = 0; i <= audioFiles.length; i++) {
        ipcRenderer.invoke('extract-metadata', audioFiles[i].path).then((metadata) => {
            if (metadata.error) {
                alert("Failed to extract metadata.");
                return;
            }
            let artistname = metadata.common.artist;
            if (artist.some(word => artistname.includes(word))) {
                const li = document.createElement('div');
                li.innerHTML = `
              <div class="rc">
              <div class="rt">${metadata.common.title}</div>
              <div class="ra">${metadata.common.artist}</div>
              </div>`;
                li.addEventListener('click', () => {
                    currentIndex = i;
                    playAudio(audioFiles[currentIndex].path, audioFiles[currentIndex].name);
                    getartist(audioFiles[currentIndex].path);
                    favON();
                });
                recc.appendChild(li);
            }
        });
    }
}

document.addEventListener('keydown', function(event) {
    let scroll = document.getElementById('rlist' && 'hlist');
    if (event.key === "ArrowUp") {
        scroll.scrollBy({ top: -300, behavior: "smooth" });
    } else if (event.key === "ArrowDown") {
        scroll.scrollBy({ top: 300, behavior: "smooth" });
    }
});

document.getElementById('stream').addEventListener('click', async() => {
    document.getElementById('cmenu').style.visibility = 'hidden';
    menupop = false;
    favButton.style.pointerEvents = 'none';
    favButton.style.opacity = '0.6';
    if (!isStreaming) {
        document.getElementById('stream').textContent = 'Folder';
        document.getElementById('file').style.visibility = "hidden";
        document.getElementById('folder').style.visibility = "hidden";
        document.getElementById('pr').textContent = 'Stream';
        document.getElementById('pr').classList.add('pr1');
        document.getElementById('clearfav').style.visibility = "hidden";
        if (favv && !isStreaming) {
            showButton.textContent = 'Favourities';
            document.getElementById('pr').classList.add('pr1');
            favv = false;
        }
        isStreaming = true;
        try {
            playlist.innerHTML = `
                <h2 style="text-align:center;">Loading</h2>
            `;
            // Fetch songs from Google Drive
            const songs = await ipcRenderer.invoke("get-songs");

            if (songs.length === 0 && isStreaming) {
                playlist.innerHTML = `<h2 style="text-align:center;">No songs found in Google Drive.</h2>`;
                return;
            }

            streamFiles = songs.map(song => ({
                name: song.name,
                path: `http://localhost:3000/stream/${song.id}/${encodeURIComponent(song.name)}`
            }));
        } catch (error) {
            console.error("Error fetching songs:", error);
        }
        audioFiles = streamFiles;
        loadPlaylist();
    } else {
        isStreaming = false;
        audioFiles = JSON.parse(localStorage.getItem('audioFiles')) || [];
        document.getElementById('stream').textContent = 'Stream';
        document.getElementById('file').style.visibility = "visible";
        document.getElementById('folder').style.visibility = "visible";
        document.getElementById('pr').textContent = 'Playlist';
        document.getElementById('pr').classList.remove('pr1');
        document.getElementById('clearfav').style.visibility = "hidden";
        loadPlaylist();
    }
});