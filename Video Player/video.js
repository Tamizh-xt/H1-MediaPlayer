const fs = require('fs');
const { webUtils } = require('electron');

const player = videojs('video');
const playpauseButton = document.getElementById('play');
const prevButton = document.getElementById('prev');
const nextButton = document.getElementById('next');
const backwardButton = document.getElementById('backward');
const forwardButton = document.getElementById('forward');
const historyBtn = document.getElementById('historyButton');
const fileInput = document.getElementById('fileInput');
const folderInput = document.getElementById('folderInput');
const playlist = document.getElementById('plist');
const historyList = document.getElementById('hlist');
const volumeSlider = document.getElementById('volumeSlider');
const replay = document.getElementById('replay');
const clear = document.getElementById('clearHistory');
const muteButton = document.getElementById('muteButton');

let videoFiles = JSON.parse(localStorage.getItem("playList")) || [];
let history = JSON.parse(localStorage.getItem("History")) || [];
let temphistory = JSON.parse(localStorage.getItem("tempHistory")) || [];
let currentIndex = 0;

let menupop = false;
let isPlaying = false;
let boosted = false;
let isMuted = false;
let infop = false;

loadPlaylist();

document.getElementById('menu').addEventListener('click', () => {
    if (menupop) {
        document.getElementById('cmenu').style.visibility = 'hidden';
        menupop = false;
    }
    else {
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

document.getElementById('showf').addEventListener('click', () => {
    document.getElementById('playlist').style.visibility = 'visible';
    document.getElementById('cmenu').style.visibility = 'hidden';
    document.getElementById('blur').classList.add('blur');
    menupop = false;
});
document.getElementById('pclose').addEventListener('click', () => {
    document.getElementById('playlist').style.visibility = 'hidden';
    document.getElementById('blur').classList.remove('blur');
});

document.getElementById('hclose').addEventListener('click', () => {
    document.getElementById('his').style.visibility = 'hidden';
    document.getElementById('blur').classList.remove('blur');
});

// Load video files from input
fileInput.addEventListener('change', (event) => {
    const files = Array.from(event.target.files);
    videoFiles = files.map(file => ({
        name: file.name,
        url: webUtils.getPathForFile(file),
        type: file.type,
        size: file.size
    }));
    loadPlaylist();
    localStorage.setItem('playList', JSON.stringify(videoFiles));
});

// Load video files from folder
folderInput.addEventListener('change', (event) => {
    const files = Array.from(event.target.files);
    videoFiles = files
        .filter(file => file.type.startsWith('video/')) // Filter for video files only
        .map(file => ({
            name: file.name,
            url: webUtils.getPathForFile(file),
            type: file.type,
            size: file.size
        }));
    loadPlaylist();
    localStorage.setItem('playList', JSON.stringify(videoFiles)); // Save to local storage
});

// Load playlist
function loadPlaylist() {
    playlist.innerHTML = '';
    videoFiles.forEach((file, index) => {
        const li = document.createElement('div');
        li.innerHTML = `
        <div class="rc"">
        <div class="rt">${file.name}</div>
        </div>`; // Display track name
        li.addEventListener('click', () => {
            currentIndex = index;
            player.show();
            document.getElementById('if').innerHTML = '';
            document.getElementById('con2').style.visibility = 'hidden';
            document.getElementById('con').style.visibility = 'visible';
            document.getElementById('file').style.visibility = 'hidden';
            document.getElementById('file').style.zIndex = '0';
            document.getElementById('folder').style.visibility = 'hidden';
            document.getElementById('folder').style.zIndex = '0';
            isPlaying = true;
            playVideo();
        });
        playlist.appendChild(li);
    });
}

document.getElementById('sel').addEventListener('click', () => {
    player.hide();
    player.pause();
    document.getElementById('if').innerHTML = '';
    document.getElementById('con2').style.visibility = 'hidden';
    document.getElementById('con').style.visibility = 'visible';
    document.getElementById('file').style.visibility = 'visible';
    document.getElementById('file').style.zIndex = '110';
    document.getElementById('folder').style.visibility = 'visible';
    document.getElementById('folder').style.zIndex = '110';
    document.getElementById('cmenu').style.visibility = 'hidden';
    menupop = false;
});

historyBtn.addEventListener('click', () => {
    document.getElementById('his').style.visibility = 'visible';
    document.getElementById('cmenu').style.visibility = 'hidden';
    document.getElementById('blur').classList.add('blur');
    menupop = false;
    historyList.innerHTML = ''; // Clear previous list
    history.forEach(track => {
        const li = document.createElement('div');
        const tr = track.name;
        li.innerHTML = `
            <div class="rc"">
            <div class="rt">${tr}</div>
            </div>`; // Display track name
        li.addEventListener('click', () => {
            player.src({ type: 'video/mp4', src: track.url });
            document.getElementById('if').innerHTML = '';
            player.play();
            showmeta(track);
            player.show();
            document.getElementById('video').style.visibility = 'visible';
            playpauseButton.textContent = 'Pause';
            document.getElementById('con2').style.visibility = 'hidden';
            document.getElementById('con').style.visibility = 'visible';
            document.getElementById('file').style.visibility = 'hidden';
            document.getElementById('file').style.zIndex = '0';
            document.getElementById('folder').style.visibility = 'hidden';
            document.getElementById('folder').style.zIndex = '0';
            isPlaying = true;
        });
        historyList.appendChild(li);
    });
});

clear.addEventListener('click', () => {
    history = []; // Clear the history array
    localStorage.removeItem('History'); // Remove from local storage
    temphistory = [];
    localStorage.removeItem('tempHistory');
    historyList.innerHTML = '';
});


// Play video
function playVideo() {
    let video = videoFiles[currentIndex];
    document.getElementById('video').style.visibility = 'visible';
    playpauseButton.textContent = 'Pause';
    player.src({ type: 'video/mp4', src: video.url });
    player.play();
    const trackIndex = temphistory.indexOf(video.url);
    if (trackIndex == -1) {
        history.push(video);
        temphistory.push(video.url);
    }
    localStorage.setItem("History", JSON.stringify(history));
    localStorage.setItem("tempHistory", JSON.stringify(temphistory));
    const file = videoFiles[currentIndex];
    showmeta(file);
}

// Play button
playpauseButton.addEventListener('click', () => {
    if (player.paused && !isPlaying) {
        player.play();
        isPlaying = true;
        playpauseButton.textContent = 'Pause';
    } else {
        player.pause();
        isPlaying = false;
        playpauseButton.textContent = 'Play';
    }
});

// Previous button
prevButton.addEventListener('click', () => {
    if (currentIndex > 0) {
        currentIndex--;
        playVideo();
    }
});

// Next button
nextButton.addEventListener('click', () => {
    if (currentIndex < videoFiles.length - 1) {
        currentIndex++;
        playVideo();
    }
});

// Forward 10 seconds
forwardButton.addEventListener('click', () => {
    player.currentTime(player.currentTime() + 20);
});
backwardButton.addEventListener('click', () => {
    player.currentTime(player.currentTime() - 20);
});

replay.addEventListener('click', () => {
    player.currentTime(0);
});


// Handle video end
player.on('ended', () => {
    currentIndex++;
    playVideo();
});

// Volume control
const audioContext = new (window.AudioContext || window.webkitAudioContext)();
const videoElement = player.tech().el_; // Get the actual video element

// Create a MediaElementSource and GainNode
const source = audioContext.createMediaElementSource(videoElement);
const gainNode = audioContext.createGain();

// Connect nodes: video → gain → destination (speakers)
source.connect(gainNode);
gainNode.connect(audioContext.destination);


// Volume control slider
volumeSlider.addEventListener('input', () => {
    if (!boosted) {
        gainNode.gain.value = volumeSlider.value;
    } else {
        gainNode.gain.value = volumeSlider.value * 2; // Boost max volume
    }
});

// Ensure audioContext is resumed when interacting
document.addEventListener('click', () => {
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }
});

player.on('pause', () => {
    playpauseButton.textContent = 'Play';
    isPlaying = false;
});

player.on('play', () => {
    playpauseButton.textContent = 'Pause';
    isPlaying = true;
});

document.getElementById('boost').addEventListener('click', () => {
    if (!boosted) {
        document.getElementById('boost').textContent = 'On';
        gainNode.gain.value = volumeSlider.value * 2;
        boosted = true;
    }
    else {
        document.getElementById('boost').textContent = 'Off';
        gainNode.gain.value = volumeSlider.value;
        boosted = false;
    }
});


document.getElementById('muteButton').addEventListener('click', () => {
    if (!isMuted) {
        gainNode.gain.value = volumeSlider.value * 0;
        isMuted = true;
        document.getElementById('muteButton').textContent = 'Unmute';
    } else {
        muteButton.textContent = 'Mute';
        gainNode.gain.value = volumeSlider.value;
        if (boosted) {
            gainNode.gain.value = volumeSlider.value * 2;
        }
        isMuted = false;
    }
});

document.getElementById('info').addEventListener('click', () => {
    if (infop) {
        document.getElementById('car').style.visibility = 'hidden';
        document.getElementById('blur').classList.remove('blur');
        document.getElementById('cmenu').style.visibility = 'hidden';
        infop = false;
    }
    else {
        document.getElementById('car').style.visibility = 'visible';
        document.getElementById('cmenu').style.visibility = 'hidden';
        document.getElementById('blur').classList.add('blur');
        infop = true;
    }
});

document.getElementById('close').addEventListener('click', () => {
    document.getElementById('car').style.visibility = 'hidden';
    document.getElementById('blur').classList.remove('blur');
    infop = false;
    menupop = false;
});

function showmeta(file) {

    document.getElementById('meta1').textContent = file.name;
    document.getElementById('meta2').textContent = `${(file.size / 1024 / 1024).toFixed(2)} Mb`;
    document.getElementById('meta3').textContent = file.type;

    const tempVideo = document.createElement('video');
    tempVideo.src = file.url;
    tempVideo.addEventListener('loadedmetadata', () => {
        let bitrate = (file.size * 8) / (tempVideo.duration * 1000); // Convert to kbps
        document.getElementById('meta4').textContent = formatTime(tempVideo.duration);
        document.getElementById('meta5').textContent = `${tempVideo.videoWidth} x ${tempVideo.videoHeight} Pixels`;
        document.getElementById('meta6').textContent = `${bitrate.toFixed(2)} Kbps`;
    });

}

function formatTime(seconds) {
    let hours = Math.floor(seconds / 3600);
    let minutes = Math.floor((seconds % 3600) / 60);
    let secs = Math.floor(seconds % 60);
    return `${hours}:${minutes < 10 ? '0' : ''}${minutes}:${secs < 10 ? '0' : ''}${secs}`;
}

document.getElementById('yt').addEventListener('click', () => {
    player.hide();
    player.pause();
    document.getElementById('con').style.visibility = 'hidden';
    document.getElementById('con2').style.visibility = 'visible';
    document.getElementById('file').style.visibility = 'hidden';
    document.getElementById('file').style.zIndex = '0';
    document.getElementById('folder').style.visibility = 'hidden';
    document.getElementById('folder').style.zIndex = '0';
    document.getElementById('cmenu').style.visibility = 'hidden';
    menupop = false;
});


document.getElementById('stream').addEventListener('click', function () {
    const url = document.getElementById('searchBar').value;
    const videoId = extractVideoID(url);

    if (videoId) {
        const playerContainer = document.getElementById('if');
        playerContainer.innerHTML = `<iframe width="1040" height="530" src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe>`;
    } else {
        alert('Please enter a valid YouTube URL.');
    }
});

function extractVideoID(url) {
    const regex = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(regex);
    return match ? match[1] : null;
}  