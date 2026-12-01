const canvas = document.getElementById('particles');
const ctx = canvas.getContext('2d');
const card = document.querySelector('.sub-5-div');
const mainContainer = document.querySelector('.main_div');
const bioElement = document.getElementById('bio-text');
const cardVideo = document.getElementById('card-video');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray = [];
let snowflakes = [];
const neonColors = ['#e4e4e4'];
const SNOW_COUNT = 120;

let mouseX = 0;
let mouseY = 0;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});


window.addEventListener('mousemove', (event) => {
    for (let i = 0; i < 2; i++) {
        particlesArray.push(new Spark(event.clientX, event.clientY));
    }

    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    mouseX = (event.clientX - centerX) / centerX;
    mouseY = (event.clientY - centerY) / centerY;
});

// -------------------- 3D --------------------
if (card && mainContainer) {
    const tiltIntensity = 15;

    const tiltTransform = (x, y) =>
        `perspective(1000px) rotateX(${x}deg) rotateY(${y}deg)`;

    const resetTransform = () => {
        card.style.transition = 'transform 0.5s ease-out';
        card.style.transform = tiltTransform(0, 0);
    };

    const applyTilt = (clientX, clientY) => {
        const isMobileOrTouch = window.innerWidth <= 1024 || window.matchMedia('(pointer: coarse)').matches;
        if (isMobileOrTouch) {
            card.style.transform = 'none';
            return;
        }

        const rect = mainContainer.getBoundingClientRect();
        const offsetX = (clientX - rect.left) / rect.width - 0.5;
        const offsetY = (clientY - rect.top) / rect.height - 0.5;

        const cardRect = card.getBoundingClientRect();
        const buffer = 40;
        const isNearCard = 
            clientX >= cardRect.left - buffer &&
            clientX <= cardRect.right + buffer &&
            clientY >= cardRect.top - buffer &&
            clientY <= cardRect.bottom + buffer;

        if (isNearCard) {
            card.style.transition = 'transform 0.1s linear';
            card.style.transform = tiltTransform(
                -offsetY * 2 * tiltIntensity,
                 offsetX * 2 * tiltIntensity
            );
        } else {
            resetTransform();
        }
    };

    mainContainer.addEventListener('mousemove', (e) => applyTilt(e.clientX, e.clientY));
    mainContainer.addEventListener('mouseleave', resetTransform);
}

// -------------------- SPARKS --------------------
class Spark {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 2 + 1;
        this.speedX = (Math.random() - 0.5) * 3;
        this.speedY = (Math.random() - 0.5) * 3;
        this.color = neonColors[Math.floor(Math.random() * neonColors.length)];
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += 0.04;
        if (this.size > 0.1) this.size -= 0.06;
    }
    draw() {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// -------------------- SNOW --------------------
class Snowflake {
    constructor(initial = false) {
        this.reset(initial);
    }
    reset(initial = false) {
        this.z = Math.random() * 0.8 + 0.2;
        this.x = Math.random() * canvas.width;
        this.y = initial ? Math.random() * canvas.height : -15;
        this.radius = this.z * 3.5 + 1;
        this.speedY = this.z * 2.5 + 0.6;
        this.opacity = this.z * 0.75 + 0.15;
        this.swingAngle = Math.random() * Math.PI * 2;
        this.swingSpeed = Math.random() * 0.02 + 0.01;
        this.swingRadius = this.z * 1.5;
    }
    update() {
        this.y += this.speedY;
        this.swingAngle += this.swingSpeed;

        this.x += Math.sin(this.swingAngle) * this.swingRadius + (mouseX * this.z * 1.5);
        this.y += mouseY * this.z * 0.8;

        if (this.y > canvas.height + 15) this.reset(false);
        if (this.x > canvas.width + 15) this.x = -15;
        if (this.x < -15) this.x = canvas.width + 15;
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.fill();
    }
}

for (let i = 0; i < SNOW_COUNT; i++) {
    snowflakes.push(new Snowflake(true));
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let flake of snowflakes) {
        flake.update();
        flake.draw();
    }

    for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
        if (particlesArray[i].size <= 0.2) {
            particlesArray.splice(i, 1);
            i--;
        }
    }

    requestAnimationFrame(animate);
}

animate();

// -------------------- REBOOT --------------------
const originalBioText = bioElement ? bioElement.innerText : '';
const weirdChars = '!@#$%^&*_+-=[]{};:<>?,./~|░▒▓█▄▀■□▪▫▬▲▼◄►◊○●◐◑◒◓';

let isSequenceRunning = false;
let isMobilePoweredOff = false;
let videoTimer = null;
let autoCycleTimer = null;
let shutdownTimeouts = [];

const VIDEO_DURATION = 6000;
const COOLDOWN_TIME = 40000;

const isMobileView = () => window.innerWidth <= 800;

function clearAllSequenceTimers() {
    clearTimeout(videoTimer);
    clearTimeout(autoCycleTimer);
    shutdownTimeouts.forEach(id => clearTimeout(id));
    shutdownTimeouts = [];
}

function vanishBioText(callback) {
    if (!bioElement) {
        if (callback) callback();
        return;
    }

    let step = 0;
    const len = originalBioText.length;

    const interval = setInterval(() => {
        if (isMobileView() && !isMobilePoweredOff) {
            clearInterval(interval);
            return;
        }

        bioElement.innerText = originalBioText
            .split('')
            .map((char, index) => {
                if (char === ' ') return ' ';
                if (index < step - 4) return '';
                if (index < step) return weirdChars[Math.floor(Math.random() * weirdChars.length)];
                return char;
            })
            .join('');

        step += 1;

        if (step > len + 5) {
            clearInterval(interval);
            bioElement.innerText = '';
            if (callback) callback();
        }
    }, 35);
}

function restoreBioText(onComplete) {
    if (!bioElement) {
        if (onComplete) onComplete();
        return;
    }
    let iteration = 0;

    const interval = setInterval(() => {
        bioElement.innerText = originalBioText
            .split('')
            .map((char, index) => {
                if (char === ' ') return ' ';
                if (index < iteration) return originalBioText[index];
                return weirdChars[Math.floor(Math.random() * weirdChars.length)];
            })
            .join('');

        if (iteration >= originalBioText.length) {
            clearInterval(interval);
            bioElement.innerText = originalBioText;
            if (onComplete) onComplete();
        }
        iteration += 1 / 2;
    }, 30);
}

function triggerCameraSnap(onComplete) {
    const island = document.querySelector('.dynamic-island');
    if (!island || !card || !isMobileView()) {
        if (onComplete) onComplete();
        return;
    }

    island.classList.add('camera-snap');

    if (!document.body.classList.contains('inverted-mode')) {
        setTimeout(() => {
            card.classList.add('screen-flash');
            setTimeout(() => {
                card.classList.remove('screen-flash');
            }, 80);
        }, 450);
    }

    setTimeout(() => {
        island.classList.remove('camera-snap');
        if (onComplete) onComplete();
    }, 1050);
}


function triggerSystemShutdown(infiniteMode = false) {
    if (isSequenceRunning || !card) return;
    isSequenceRunning = true;
    if (infiniteMode && typeof pauseTrack === 'function' && isPlaying) {
        pauseTrack();
    }
    vanishBioText(() => {
        if (infiniteMode && !isMobilePoweredOff) return;

        const targets = [
            document.querySelector('.avatar'),
            document.querySelector('.text-block h1'),
            document.querySelector('.mid_div'),
            ...document.querySelectorAll('.icon-btn'),
            'CARD_GLOW'
        ].filter(Boolean);

        for (let i = targets.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [targets[i], targets[j]] = [targets[j], targets[i]];
        }

        targets.forEach((item, index) => {
            const tId = setTimeout(() => {
                if (item === 'CARD_GLOW') {
                    card.classList.add('power-off');
                } else {
                    item.classList.add('glitch-out');
                }
            }, index * 180);
            shutdownTimeouts.push(tId);
        });

        const totalShutdownTime = targets.length * 180 + 300;
        const vStartId = setTimeout(() => {
            if (cardVideo) {
                cardVideo.muted = true;
                cardVideo.loop = infiniteMode;
                cardVideo.currentTime = 0;
                cardVideo.classList.add('playing');
                cardVideo.play().catch((err) => console.warn('Video not started:', err));
            }

            if (!infiniteMode) {
                clearTimeout(videoTimer);
                videoTimer = setTimeout(restoreSystem, VIDEO_DURATION);
            }
        }, totalShutdownTime);
        shutdownTimeouts.push(vStartId);
    });
}



function restoreSystem() {
    clearAllSequenceTimers();

    if (cardVideo) {
        cardVideo.loop = false;
        cardVideo.classList.remove('playing');
        setTimeout(() => cardVideo.pause(), 400);
    }

    setTimeout(() => {
        triggerCameraSnap(() => {
            if (card) card.classList.remove('power-off');

            const hiddenElements = Array.from(document.querySelectorAll('.glitch-out'));
            for (let i = hiddenElements.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [hiddenElements[i], hiddenElements[j]] = [hiddenElements[j], hiddenElements[i]];
            }

            hiddenElements.forEach((el, index) => {
                const tId = setTimeout(() => {
                    el.classList.remove('glitch-out');
                }, 350 + index * 220);
                shutdownTimeouts.push(tId);
            });

            const totalRestoreTime = 350 + hiddenElements.length * 220 + 250;
            const bioTimer = setTimeout(() => {
                restoreBioText(() => {
                    isSequenceRunning = false;
                    if (!isMobileView()) {
                        autoCycleTimer = setTimeout(() => triggerSystemShutdown(false), COOLDOWN_TIME);
                    }
                });
            }, totalRestoreTime);
            shutdownTimeouts.push(bioTimer);
        });
    }, 400);
}

if (cardVideo) {
    cardVideo.addEventListener('ended', () => {
        if (!isMobilePoweredOff) {
            restoreSystem();
        }
    });
}
const powerBtn = document.querySelector('.power-btn');
let isPowerBtnOnCooldown = false;
const POWER_BTN_COOLDOWN = 3500;

if (powerBtn) {
    powerBtn.addEventListener('click', () => {
        if (!isMobileView()) return;

        if (isPowerBtnOnCooldown || (!isMobilePoweredOff && isSequenceRunning)) {
            return;
        }

        isPowerBtnOnCooldown = true;
        setTimeout(() => {
            isPowerBtnOnCooldown = false;
        }, POWER_BTN_COOLDOWN);

        if (!isMobilePoweredOff) {
            isMobilePoweredOff = true;
            clearAllSequenceTimers();
            triggerSystemShutdown(true);
        } else {
            isMobilePoweredOff = false;
            restoreSystem();
        }
    });
}

if (!isMobileView()) {
    autoCycleTimer = setTimeout(() => triggerSystemShutdown(false), COOLDOWN_TIME);
}

// -------------------- PLAYA --------------------
const tracks = [
    {
        title: 'Let\'s keep pretending',
        artist: 'harmxny',
        src: 'Source/music/lkp.mp3',
        cover: 'Source/covers/lkp.png'
    },
    {
        title: 'MIDNIGHT SUN',
        artist: 'Raul Apxpei',
        src: 'Source/music/mnsun.mp3',
        cover: 'Source/covers/midnightsun.png'
    },
    {
        title: 'Diamonds and Pearls',
        artist: 'PROJECTprojectXxx',
        src: 'Source/music/dnp.mp3',
        cover: 'Source/covers/dnp.png'
    },
    {
        title: 'Watch This',
        artist: 'Lil Uzi Vert',
        src: 'Source/music/watchthis.mp3',
        cover: 'Source/covers/WatchThis.png'
    }
];

const audioPlayer = document.getElementById('audio-player');
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const trackNameEl = document.getElementById('track-name');
const trackArtistEl = document.getElementById('track-artist');
const trackCoverEl = document.getElementById('track-cover');
const playlistEl = document.getElementById('playlist');

let currentTrackIndex = 0;
let isPlaying = false;

function formatTime(sec) {
    if (isNaN(sec)) return '0:00';
    const minutes = Math.floor(sec / 60);
    const seconds = Math.floor(sec % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

function renderPlaylist() {
    if (!playlistEl) return;
    playlistEl.innerHTML = '';
    tracks.forEach((track, index) => {
        const item = document.createElement('div');
        item.className = `playlist-item ${index === currentTrackIndex ? 'active' : ''}`;
        item.innerHTML = `
            <span class="playlist-item-title">${track.title}</span>
            <span class="playlist-item-artist">${track.artist}</span>
        `;
        item.addEventListener('click', () => {
            loadTrack(index);
            playTrack();
        });
        playlistEl.appendChild(item);
    });
}

function loadTrack(index) {
    currentTrackIndex = index;
    const track = tracks[index];
    if (!audioPlayer) return;

    audioPlayer.src = track.src;
    trackNameEl.textContent = track.title;
    trackArtistEl.textContent = track.artist;
    if (trackCoverEl && track.cover) trackCoverEl.src = track.cover;

    progressBar.value = 0;
    currentTimeEl.textContent = '0:00';
    renderPlaylist();
}

function playTrack() {
    if (!audioPlayer || isMobilePoweredOff || isSequenceRunning) return;

    audioPlayer.play().then(() => {
        isPlaying = true;
        const icon = document.getElementById('play-pause-icon');
        if (icon) icon.src = 'Source/icons/pause.png';
    }).catch(err => console.warn('Autostart blocked:', err));
}

function pauseTrack() {
    if (!audioPlayer) return;
    audioPlayer.pause();
    isPlaying = false;
    const icon = document.getElementById('play-pause-icon');
    if (icon) icon.src = 'Source/icons/play.png';
}


if (playBtn) {
    playBtn.addEventListener('click', () => {
        isPlaying ? pauseTrack() : playTrack();
    });
}

if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        currentTrackIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
        loadTrack(currentTrackIndex);
        if (isPlaying) playTrack();
    });
}

if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
        loadTrack(currentTrackIndex);
        if (isPlaying) playTrack();
    });
}

if (audioPlayer) {
    audioPlayer.addEventListener('loadedmetadata', () => {
        durationEl.textContent = formatTime(audioPlayer.duration);
    });

    audioPlayer.addEventListener('timeupdate', () => {
        if (audioPlayer.duration) {
            progressBar.value = (audioPlayer.currentTime / audioPlayer.duration) * 100;
            currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
        }
    });

    audioPlayer.addEventListener('ended', () => {
        currentTrackIndex = (currentTrackIndex + 1) % tracks.length;
        loadTrack(currentTrackIndex);
        playTrack();
    });
}

if (progressBar) {
    progressBar.addEventListener('input', () => {
        if (audioPlayer && audioPlayer.duration) {
            audioPlayer.currentTime = (progressBar.value / 100) * audioPlayer.duration;
        }
    });
}

loadTrack(0);
// -------------------- VOLUME --------------------
const volumeSlider = document.getElementById('volume-slider');
const muteBtn = document.getElementById('mute-btn');
const volUpBtn = document.querySelector('.vol-up');
const volDownBtn = document.querySelector('.vol-down');
const dynamicIsland = document.getElementById('dynamic-island');
const islandVolFill = document.getElementById('island-vol-fill');
const islandVolIcon = document.getElementById('island-vol-icon');

let currentVolume = 0.7;
let lastVolume = 0.7;
let islandVolTimer = null;

if (audioPlayer) {
    audioPlayer.volume = currentVolume;
}

function updateVolumeUI(vol) {
    currentVolume = Math.max(0, Math.min(1, Number(vol.toFixed(2))));

    if (audioPlayer) {
        audioPlayer.volume = currentVolume;
    }
    if (volumeSlider) {
        volumeSlider.value = currentVolume;
    }
const icon = currentVolume === 0 
    ? '<img src="Source/icons/mute.png" alt="Mute">' 
    : '<img src="Source/icons/volume.png" alt="Volume">';

if (muteBtn) muteBtn.innerHTML = icon;
if (islandVolIcon) islandVolIcon.innerHTML = icon;

if (islandVolFill) {
    islandVolFill.style.width = `${currentVolume * 100}%`;
}

}
function showIslandVolume() {
    if (!dynamicIsland || window.innerWidth > 800 || isMobilePoweredOff) return;

    dynamicIsland.classList.add('show-volume');
    clearTimeout(islandVolTimer);
    islandVolTimer = setTimeout(() => {
        dynamicIsland.classList.remove('show-volume');
    }, 1500);
}
if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        if (val > 0) lastVolume = val;
        updateVolumeUI(val);
    });
}

if (muteBtn) {
    muteBtn.addEventListener('click', () => {
        if (currentVolume > 0) {
            lastVolume = currentVolume;
            updateVolumeUI(0);
        } else {
            updateVolumeUI(lastVolume || 0.5);
        }
    });
}
if (volUpBtn) {
    volUpBtn.addEventListener('click', () => {
        if (window.innerWidth > 800 || isMobilePoweredOff) return;
        updateVolumeUI(currentVolume + 0.1);
        showIslandVolume();
    });
}

if (volDownBtn) {
    volDownBtn.addEventListener('click', () => {
        if (window.innerWidth > 800 || isMobilePoweredOff) return;
        updateVolumeUI(currentVolume - 0.1);
        showIslandVolume();
    });
}
updateVolumeUI(currentVolume);

// -------------------- BUTTONS HOVER --------------------
const iconBtns = document.querySelectorAll('.icon-btn');

iconBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const isTouchOrMobile = window.innerWidth <= 800 || window.matchMedia('(pointer: coarse)').matches;
        if (!isTouchOrMobile) return;
        if (!btn.classList.contains('tooltip-open')) {
            e.preventDefault();
            iconBtns.forEach(b => b.classList.remove('tooltip-open')); 
            btn.classList.add('tooltip-open');
        }
    });
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.icon-btn')) {
        iconBtns.forEach(b => b.classList.remove('tooltip-open'));
    }
});
// -------------------- ACTION BUTTON --------------------

const actionBtn = document.querySelector('.action-btn');
const invertWave = document.getElementById('invert-wave');
const powerErrorMsg = document.getElementById('power-error-msg');
let errorMsgTimer = null;

function syncInvertMaskPosition() {
    if (!card || !invertWave || window.innerWidth > 800) return;

    const rect = card.getBoundingClientRect();
    const border = 5;

    const top = rect.top + border;
    const left = rect.left + border;
    const right = window.innerWidth - (rect.right - border);
    const bottom = window.innerHeight - (rect.bottom - border);

    invertWave.style.setProperty('--mask-top', `${top}px`);
    invertWave.style.setProperty('--mask-right', `${right}px`);
    invertWave.style.setProperty('--mask-bottom', `${bottom}px`);
    invertWave.style.setProperty('--mask-left', `${left}px`);
}

window.addEventListener('resize', syncInvertMaskPosition);
syncInvertMaskPosition();

function showPowerOffError() {
    if (!powerErrorMsg) return;

    const errorTexts = [
        'Go fuck yourself :)'
    ];
    powerErrorMsg.textContent = errorTexts[Math.floor(Math.random() * errorTexts.length)];
    powerErrorMsg.classList.add('visible');

    clearTimeout(errorMsgTimer);
    errorMsgTimer = setTimeout(() => {
        powerErrorMsg.classList.remove('visible');
    }, 2200);
}

if (actionBtn && card && invertWave) {
    actionBtn.addEventListener('click', () => {
        if (window.innerWidth > 800) return;

        if (isMobilePoweredOff) {
            showPowerOffError();
            return;
        }

        syncInvertMaskPosition();

        const btnRect = actionBtn.getBoundingClientRect();
        const centerX = btnRect.left + btnRect.width / 2;
        const centerY = btnRect.top + btnRect.height / 2;

        invertWave.style.setProperty('--invert-x', `${centerX}px`);
        invertWave.style.setProperty('--invert-y', `${centerY}px`);

        document.body.classList.toggle('inverted-mode');
    });
}
// -------------------- VISUALIZER --------------------
const visCanvas = document.getElementById('visualizer');
const visCtx = visCanvas ? visCanvas.getContext('2d') : null;

let audioCtx = null;
let analyser = null;
let dataArray = null;
let isAudioApiConnected = false;
let useFallbackVisualizer = false;

function resizeVisualizer() {
    if (!visCanvas) return;
    visCanvas.width = visCanvas.offsetWidth;
    visCanvas.height = visCanvas.offsetHeight;
}

window.addEventListener('resize', resizeVisualizer);
resizeVisualizer();
function initAudioVisualizer() {
    if (isAudioApiConnected || useFallbackVisualizer || !audioPlayer) return;

    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();
        analyser = audioCtx.createAnalyser();

        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.84;

        const source = audioCtx.createMediaElementSource(audioPlayer);
        source.connect(analyser);
        analyser.connect(audioCtx.destination);

        dataArray = new Uint8Array(analyser.frequencyBinCount);
        isAudioApiConnected = true;
    } catch (err) {
        console.warn('Web Audio API reserve:', err);
        useFallbackVisualizer = true;
    }
}
if (playBtn) {
    playBtn.addEventListener('click', () => {
        if (!isAudioApiConnected && !useFallbackVisualizer) {
            initAudioVisualizer();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    });
}

let fallbackPhase = 0;

function drawVisualizer() {
    requestAnimationFrame(drawVisualizer);
    if (!visCanvas || !visCtx) return;

    const width = visCanvas.width;
    const height = visCanvas.height;
    visCtx.clearRect(0, 0, width, height);
    if (isMobilePoweredOff || (card && card.classList.contains('power-off'))) return;

    const barWidth = 3;
    const barGap = 2;
    const totalStep = barWidth + barGap;
    const barCount = Math.floor(width / totalStep);

    visCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    visCtx.shadowColor = 'rgba(255, 255, 255, 0.6)';
    visCtx.shadowBlur = 8;

    if (isAudioApiConnected && analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray);

        const usableBins = Math.floor(dataArray.length * 0.65);

        for (let i = 0; i < barCount; i++) {
            const distFromEdge = Math.min(i, barCount - 1 - i) / (barCount / 2);
            const curvedPos = Math.pow(distFromEdge, 1.35);
            const exactBin = curvedPos * (usableBins - 1);
            const binLow = Math.floor(exactBin);
            const binHigh = Math.min(usableBins - 1, binLow + 1);
            const fraction = exactBin - binLow;

            const baseVal = dataArray[binLow] * (1 - fraction) + dataArray[binHigh] * fraction;
            const sideVariation = i < barCount / 2 
                ? (i % 2 === 0 ? 1.08 : 0.92) 
                : (i % 3 === 0 ? 1.08 : 0.92);
            const centerBoost = 0.85 + distFromEdge * 0.55;

            const rawValue = isPlaying ? baseVal * centerBoost * sideVariation : 0;
            const percent = Math.min(1, Math.pow(rawValue / 255, 1.3));

            const barHeight = Math.max(2, percent * (height - 4));
            const x = i * totalStep + (width - barCount * totalStep) / 2;
            const y = height - barHeight;

            visCtx.fillRect(x, y, barWidth, barHeight);
        }
    }



}

drawVisualizer();
// -------------------- TITLE TYPEWRITER --------------------
const titlePhrases = [
    'zdvonix.github.io',
    '~$> Zdvonix',
    'C++ developer',
];
const idleText = 'ᴢ ᴅ ᴠ ᴏ ɴ ɪ x'; 

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
let isPaused = false;
let cursorVisible = true;

function renderTitle() {
    const currentPhrase = titlePhrases[phraseIndex];
    const visibleText = currentPhrase.substring(0, charIndex);
    if (charIndex === 0) {
        document.title = idleText;
        return;
    }

    const cursor = (!isPaused || cursorVisible) ? '|' : '';
    document.title = visibleText + cursor;
}
setInterval(() => {
    if (isPaused && charIndex > 0) {
        cursorVisible = !cursorVisible;
        renderTitle();
    }
}, 450);

function typeTitle() {
    const currentPhrase = titlePhrases[phraseIndex];
    if (isDeleting && charIndex === 0) {
        isDeleting = false;
        isPaused = false;
        cursorVisible = true;
        phraseIndex = (phraseIndex + 1) % titlePhrases.length;
    }

    isPaused = false;
    cursorVisible = true;

    if (isDeleting) {
        charIndex--;
    } else {
        charIndex++;
    }

    renderTitle();

    let speed = isDeleting ? 90 : 160;

    if (!isDeleting && charIndex === currentPhrase.length) {
        isPaused = true;
        speed = 2500;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isPaused = true;
        speed = 1800;
    }

    setTimeout(typeTitle, speed);
}

typeTitle();

function enableMobileFullscreen() {
    if (window.innerWidth > 800) return;
    const elem = document.documentElement;
    if (!document.fullscreenElement && elem.requestFullscreen) {
        elem.requestFullscreen().catch(() => {});
    }
}
document.addEventListener('click', enableMobileFullscreen, { once: true });
