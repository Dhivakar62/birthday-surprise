/* ==================== BACKGROUND MUSIC & SYNTHESIZER ==================== */
const bgMusic = document.getElementById('bg-music');
const musicToggle = document.getElementById('music-toggle');
let audioContext = null;
let synthInterval = null;
let isSynthPlaying = false;
let isAudioPlaying = false;

// Synthesizer notes (frequencies) for a soft piano-like background arpeggio
// progression: Cmaj9 -> G6 -> Am9 -> Fmaj7
const chords = [
    [130.81, 164.81, 196.00, 246.94, 293.66], // C3, E3, G3, B3, D4
    [98.00, 146.83, 196.00, 246.94, 293.66],  // G2, D3, G3, B3, D4
    [110.00, 146.83, 174.61, 220.00, 261.63], // A2, D3, F3, A3, C4
    [87.31, 130.81, 174.61, 220.00, 261.63]   // F2, C3, F3, A3, C4
];

function playSynthTone(freq, startTime, duration) {
    if (!audioContext) return;
    
    // Main oscillator (sine wave for soft tone)
    const osc = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    // Sub oscillator for warmth
    const subOsc = audioContext.createOscillator();
    const subGain = audioContext.createGain();
    
    // Low pass filter to make it sound mellow (like a rhodes)
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, startTime);
    filter.Q.setValueAtTime(1, startTime);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    
    subOsc.type = 'triangle';
    subOsc.frequency.setValueAtTime(freq / 2, startTime);

    // Envelopes
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.12, startTime + 0.08); // attack
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration); // decay
    
    subGain.gain.setValueAtTime(0, startTime);
    subGain.gain.linearRampToValueAtTime(0.04, startTime + 0.1);
    subGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    // Connections
    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gainNode);
    filter.connect(subGain);
    
    gainNode.connect(audioContext.destination);
    subGain.connect(audioContext.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
    
    subOsc.start(startTime);
    subOsc.stop(startTime + duration);
}

function startSynthLoop() {
    if (isSynthPlaying) return;
    isSynthPlaying = true;
    
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    let chordIndex = 0;
    let step = 0;
    
    const scheduleNextNotes = () => {
        const chord = chords[chordIndex];
        const now = audioContext.currentTime;
        
        // Arpeggiate chord notes
        for (let i = 0; i < chord.length; i++) {
            // schedule note with delay
            const noteDelay = i * 0.4;
            playSynthTone(chord[i], now + noteDelay, 2.5);
        }
        
        // Cycle chords
        chordIndex = (chordIndex + 1) % chords.length;
    };
    
    scheduleNextNotes();
    // Repeat every 3 seconds
    synthInterval = setInterval(scheduleNextNotes, 3000);
}

function stopSynthLoop() {
    isSynthPlaying = false;
    if (synthInterval) {
        clearInterval(synthInterval);
    }
}

// Start general audio
function startMusic() {
    // Attempt playing the background track
    bgMusic.play()
        .then(() => {
            isAudioPlaying = true;
            musicToggle.classList.add('playing');
            musicToggle.querySelector('.music-text').textContent = "Playing";
        })
        .catch(err => {
            console.log("Audio tag play blocked/failed, falling back to Web Audio Synthesizer:", err);
            // Fall back to live synthesized piano loop
            startSynthLoop();
            isAudioPlaying = true;
            musicToggle.classList.add('playing');
            musicToggle.querySelector('.music-text').textContent = "Acoustic Synth";
        });
}

function pauseMusic() {
    bgMusic.pause();
    stopSynthLoop();
    isAudioPlaying = false;
    musicToggle.classList.remove('playing');
    musicToggle.querySelector('.music-text').textContent = "Muted";
}

musicToggle.addEventListener('click', () => {
    if (isAudioPlaying) {
        pauseMusic();
    } else {
        startMusic();
    }
});

/* ==================== PARTICLE SYSTEMS (CANVAS) ==================== */
class ParticleSystem {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.resize();
        
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    addConfettiBurst(x, y, count = 50) {
        const colors = ['#fcd2d1', '#fae1dd', '#ffd166', '#06d6a0', '#118ab2', '#b388ff', '#fcd2d1'];
        for (let i = 0; i < count; i++) {
            this.particles.push({
                type: 'confetti',
                x: x,
                y: y,
                size: Math.random() * 8 + 4,
                color: colors[Math.floor(Math.random() * colors.length)],
                velocityX: (Math.random() - 0.5) * 12,
                velocityY: (Math.random() - 0.7) * 12 - 4,
                rotation: Math.random() * 360,
                rotationSpeed: (Math.random() - 0.5) * 10,
                opacity: 1,
                decay: Math.random() * 0.015 + 0.01
            });
        }
    }

    addHeart(x, y) {
        const colors = ['#ef476f', '#fcd2d1', '#ff85a1', '#ff99c8'];
        this.particles.push({
            type: 'heart',
            x: x,
            y: y,
            size: Math.random() * 10 + 12,
            color: colors[Math.floor(Math.random() * colors.length)],
            velocityX: (Math.random() - 0.5) * 2,
            velocityY: -Math.random() * 1.5 - 1,
            opacity: 1,
            rotation: (Math.random() - 0.5) * 30,
            swaySpeed: Math.random() * 0.05 + 0.02,
            swayOffset: Math.random() * 100
        });
    }

    addBalloon(x) {
        const colors = ['#fcd2d1', '#fae1dd', '#ffd166', '#06d6a0', '#118ab2', '#b388ff'];
        this.particles.push({
            type: 'balloon',
            x: x,
            y: this.canvas.height + 50,
            width: Math.random() * 20 + 30,
            height: Math.random() * 25 + 40,
            color: colors[Math.floor(Math.random() * colors.length)],
            velocityX: (Math.random() - 0.5) * 1,
            velocityY: -Math.random() * 1.2 - 0.8,
            swaySpeed: Math.random() * 0.02 + 0.01,
            swayOffset: Math.random() * 100,
            stringLength: Math.random() * 30 + 40
        });
    }

    addStar(x, y) {
        this.particles.push({
            type: 'star',
            x: x,
            y: y,
            size: Math.random() * 3 + 2,
            opacity: Math.random() * 0.5 + 0.5,
            blinkSpeed: Math.random() * 0.05 + 0.02
        });
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            if (p.type === 'confetti') {
                p.x += p.velocityX;
                p.y += p.velocityY;
                p.velocityY += 0.2; // gravity
                p.velocityX *= 0.98; // friction
                p.rotation += p.rotationSpeed;
                p.opacity -= p.decay;

                if (p.opacity <= 0) {
                    this.particles.splice(i, 1);
                }
            } 
            else if (p.type === 'heart') {
                p.y += p.velocityY;
                p.x += Math.sin(Date.now() * p.swaySpeed + p.swayOffset) * 0.5;
                p.opacity -= 0.006;

                if (p.opacity <= 0) {
                    this.particles.splice(i, 1);
                }
            }
            else if (p.type === 'balloon') {
                p.y += p.velocityY;
                p.x += Math.sin(Date.now() * p.swaySpeed + p.swayOffset) * 0.8;

                if (p.y < -100) {
                    this.particles.splice(i, 1);
                }
            }
            else if (p.type === 'star') {
                p.opacity += Math.sin(Date.now() * p.blinkSpeed) * 0.05;
                // Keep within boundaries
                if (p.opacity < 0.1) p.opacity = 0.1;
                if (p.opacity > 1) p.opacity = 1;
            }
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach(p => {
            if (p.type === 'confetti') {
                this.ctx.save();
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate((p.rotation * Math.PI) / 180);
                this.ctx.fillStyle = p.color;
                this.ctx.globalAlpha = p.opacity;
                this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
                this.ctx.restore();
            }
            else if (p.type === 'heart') {
                this.ctx.save();
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate((p.rotation * Math.PI) / 180);
                this.ctx.fillStyle = p.color;
                this.ctx.globalAlpha = p.opacity;
                
                // Draw heart shape
                this.ctx.beginPath();
                this.ctx.moveTo(0, 0);
                this.ctx.bezierCurveTo(-p.size / 2, -p.size / 2, -p.size, 0, 0, p.size * 0.85);
                this.ctx.bezierCurveTo(p.size, 0, p.size / 2, -p.size / 2, 0, 0);
                this.ctx.closePath();
                this.ctx.fill();
                this.ctx.restore();
            }
            else if (p.type === 'balloon') {
                this.ctx.save();
                this.ctx.translate(p.x, p.y);
                this.ctx.globalAlpha = 0.85;

                // String
                this.ctx.beginPath();
                this.ctx.moveTo(0, p.height / 2);
                this.ctx.bezierCurveTo(
                    -5, p.height / 2 + p.stringLength / 3,
                    5, p.height / 2 + (p.stringLength * 2) / 3,
                    0, p.height / 2 + p.stringLength
                );
                this.ctx.strokeStyle = 'rgba(0,0,0,0.2)';
                this.ctx.lineWidth = 1.5;
                this.ctx.stroke();

                // Balloon body (ellipse)
                this.ctx.beginPath();
                this.ctx.ellipse(0, 0, p.width / 2, p.height / 2, 0, 0, Math.PI * 2);
                this.ctx.fillStyle = p.color;
                this.ctx.fill();

                // Highlight
                this.ctx.beginPath();
                this.ctx.ellipse(-p.width / 6, -p.height / 6, p.width / 8, p.height / 8, Math.PI / 4, 0, Math.PI * 2);
                this.ctx.fillStyle = 'rgba(255,255,255,0.4)';
                this.ctx.fill();

                // Balloon knot (triangle at base)
                this.ctx.beginPath();
                this.ctx.moveTo(-4, p.height / 2);
                this.ctx.lineTo(4, p.height / 2);
                this.ctx.lineTo(0, p.height / 2 + 5);
                this.ctx.closePath();
                this.ctx.fillStyle = p.color;
                this.ctx.fill();

                this.ctx.restore();
            }
            else if (p.type === 'star') {
                this.ctx.save();
                this.ctx.globalAlpha = p.opacity;
                this.ctx.fillStyle = '#ffd166';
                
                // Draw simple star
                const drawStarShape = (cx, cy, spikes, outerRadius, innerRadius) => {
                    let rot = Math.PI / 2 * 3;
                    let x = cx;
                    let y = cy;
                    const step = Math.PI / spikes;

                    this.ctx.beginPath();
                    this.ctx.moveTo(cx, cy - outerRadius);
                    for (let i = 0; i < spikes; i++) {
                        x = cx + Math.cos(rot) * outerRadius;
                        y = cy + Math.sin(rot) * outerRadius;
                        this.ctx.lineTo(x, y);
                        rot += step;

                        x = cx + Math.cos(rot) * innerRadius;
                        y = cy + Math.sin(rot) * innerRadius;
                        this.ctx.lineTo(x, y);
                        rot += step;
                    }
                    this.ctx.lineTo(cx, cy - outerRadius);
                    this.ctx.closePath();
                    this.ctx.fill();
                };

                drawStarShape(p.x, p.y, 4, p.size, p.size / 2);
                this.ctx.restore();
            }
        });
    }

    startAnimationLoop() {
        const loop = () => {
            this.update();
            this.draw();
            requestAnimationFrame(loop);
        };
        requestAnimationFrame(loop);
    }
}

// Instantiate loaders
const loadingSystem = new ParticleSystem('loading-canvas');
const mainSystem = new ParticleSystem('particles-canvas');

loadingSystem.startAnimationLoop();
mainSystem.startAnimationLoop();

// Populate background elements immediately
for (let i = 0; i < 40; i++) {
    mainSystem.addStar(Math.random() * window.innerWidth, Math.random() * window.innerHeight);
    loadingSystem.addStar(Math.random() * window.innerWidth, Math.random() * window.innerHeight);
}

// Slowly launch balloons and stars on main canvas
setInterval(() => {
    if (document.getElementById('loading-screen').style.display === 'none') {
        if (Math.random() > 0.4) {
            mainSystem.addBalloon(Math.random() * window.innerWidth);
        }
    }
}, 5000);

// Add heart particles on click or touch
window.addEventListener('click', (e) => {
    // Avoid spawning hearts directly inside buttons or cards
    if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'VIDEO' && !e.target.closest('.letter-envelope')) {
        mainSystem.addHeart(e.clientX, e.clientY);
        if (Math.random() > 0.7) {
            mainSystem.addConfettiBurst(e.clientX, e.clientY, 10);
        }
    }
});


/* ==================== 1. LOADING TIMELINE ==================== */
const loadingScreen = document.getElementById('loading-screen');
const loadingBar = document.getElementById('loading-bar');
const loadingText = document.getElementById('loading-text');
const startPrompt = document.getElementById('start-prompt');
const btnEnter = document.getElementById('btn-enter');
const flame = document.getElementById('flame');
const candle = document.getElementById('candle');

let progress = 0;
const loadingInterval = setInterval(() => {
    // Increase loader speed slightly
    progress += Math.floor(Math.random() * 8) + 4;
    if (progress >= 100) {
        progress = 100;
        clearInterval(loadingInterval);
        finishLoading();
    }
    loadingBar.style.width = progress + '%';
}, 150);

function finishLoading() {
    // 1. Update status
    loadingText.textContent = "Ready! ✨";
    
    // 2. Light up the candle flame
    setTimeout(() => {
        flame.classList.remove('hidden-flame');
        flame.classList.add('lit-flame');
        loadingText.innerHTML = "Make a wish! 🎂";
        
        // 3. Fire loading confetti burst
        loadingSystem.addConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.4, 70);
        
        // 4. Reveal Enter button
        setTimeout(() => {
            document.querySelector('.loading-bar-container').style.opacity = '0';
            setTimeout(() => {
                document.querySelector('.loading-bar-container').style.display = 'none';
                startPrompt.classList.remove('hidden');
                startPrompt.style.opacity = '0';
                setTimeout(() => startPrompt.style.opacity = '1', 50);
            }, 500);
        }, 800);
    }, 800);
}

// Enter Main Website Action
btnEnter.addEventListener('click', () => {
    // Play Background track / Fallback Synth
    startMusic();
    
    // Confetti explosion
    mainSystem.addConfettiBurst(window.innerWidth / 2, window.innerHeight / 2, 120);
    
    // Smooth transition
    loadingScreen.style.opacity = '0';
    document.getElementById('main-content').classList.remove('hidden');
    
    setTimeout(() => {
        loadingScreen.style.display = 'none';
        musicToggle.classList.remove('hidden');
        
        // Trigger layout reveal
        triggerScrollReveal();
    }, 1000);
});

// Click on candle stick triggers mini confetti sparks
candle.addEventListener('click', (e) => {
    if (flame.classList.contains('lit-flame')) {
        loadingSystem.addConfettiBurst(window.innerWidth / 2, window.innerHeight * 0.35, 20);
    }
});


/* ==================== 4. INTERACTIVE VIDEO MEMORIES ==================== */
// Handled dynamically in loadDynamicMedia() below


/* ==================== 7. LETTER ENVELOPE INTERACTION ==================== */
const envelope = document.getElementById('envelope');
const paperLetter = document.getElementById('paper-letter');

envelope.addEventListener('click', (e) => {
    // Prevent toggling when double clicking inside paper letter to edit names
    if (e.target.closest('.paper-letter') && (e.target.classList.contains('editable-name') || e.target.closest('.editable-name'))) {
        return;
    }
    
    if (!envelope.classList.contains('open')) {
        envelope.classList.add('open');
        mainSystem.addConfettiBurst(envelope.getBoundingClientRect().left + envelope.offsetWidth/2, envelope.getBoundingClientRect().top, 35);
    } else {
        // Only close if clicking outside the paper text boundaries
        if (!e.target.closest('.paper-letter')) {
            envelope.classList.remove('open');
        }
    }
});


/* ==================== STATE MANAGEMENT & NAME PERSISTENCE ==================== */
const editableName = document.querySelector('.editable-name');
const editableSignature = document.querySelector('.editable-signature');

// Load stored custom names if exist
if (localStorage.getItem('birthday_friend_sender')) {
    const sender = localStorage.getItem('birthday_friend_sender');
    editableName.textContent = sender;
    editableSignature.textContent = sender;
}

const saveSenderName = (e) => {
    const newName = e.target.textContent.trim() || "Your Name";
    localStorage.setItem('birthday_friend_sender', newName);
    
    // Sync both fields
    if (e.target === editableName) {
        editableSignature.textContent = newName;
    } else {
        editableName.textContent = newName;
    }
};

editableName.addEventListener('blur', saveSenderName);
editableSignature.addEventListener('blur', saveSenderName);

// Clean focus outline
editableName.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        editableName.blur();
    }
});
editableSignature.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        editableSignature.blur();
    }
});


/* ==================== ANIMATE / REVEAL ON SCROLL ==================== */
function triggerScrollReveal() {
    const reveals = document.querySelectorAll('.reveal-item');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                
                // Extra spark when card is revealed
                if (entry.target.classList.contains('glass-card')) {
                    const rect = entry.target.getBoundingClientRect();
                    mainSystem.addHeart(rect.left + rect.width / 2, rect.top + rect.height / 2);
                }
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    });

    reveals.forEach(reveal => {
        observer.observe(reveal);
    });
}

/* ==================== DYNAMIC MEDIA SCANNER & POPULATOR ==================== */
async function fetchDirectoryMedia(path, fallbackList) {
    try {
        const response = await fetch(path);
        if (!response.ok) return fallbackList;
        const text = await response.text();
        
        if (text.includes('<html') || text.includes('<pre>') || text.includes('Index of')) {
            const parser = new DOMParser();
            const doc = parser.parseFromString(text, 'text/html');
            const links = Array.from(doc.querySelectorAll('a'))
                .map(a => decodeURIComponent(a.getAttribute('href')))
                .filter(href => {
                    const clean = href.trim().toLowerCase();
                    return !clean.startsWith('.') && 
                           !clean.startsWith('/') && 
                           !clean.includes('?') &&
                           (clean.endsWith('.jpg') || clean.endsWith('.jpeg') || clean.endsWith('.png') || clean.endsWith('.gif') || clean.endsWith('.mp4') || clean.endsWith('.webm'));
                })
                .map(href => href.split('/').pop());
            
            if (links.length > 0) {
                return [...new Set(links)];
            }
        }
        return fallbackList;
    } catch (e) {
        console.log(`Failed to fetch live directory listing for ${path}, using fallback:`, e);
        return fallbackList;
    }
}

async function loadDynamicMedia() {
    let images = [];
    let videos = [];

    try {
        const response = await fetch('assets/media-list.json');
        if (response.ok) {
            const data = await response.json();
            images = data.images || [];
            videos = data.videos || [];
        }
    } catch (e) {
        console.warn("Could not load assets/media-list.json, trying live scan:", e);
    }

    // Scan server directory if supported (live updates)
    images = await fetchDirectoryMedia('assets/images/', images);
    videos = await fetchDirectoryMedia('assets/videos/', videos);

    console.log("Loaded images:", images);
    console.log("Loaded videos:", videos);

    // 1. Render Memories Grid
    const memoryGrid = document.querySelector('.memory-grid');
    if (memoryGrid) {
        memoryGrid.innerHTML = '';
        const emojis = ['☕', '🎒', '📸', '🌟', '🧁', '🎈', '🌻', '🎉', '🧸', '🐱', '💖'];
        const titles = [
            'First Meeting', 'Crazy Adventures', 'Unforgettable Moments', 
            'Laugh Out Loud', 'Special Days', 'Quiet Understandings', 
            'Cozy Coffee Chats', 'Golden Hours', 'Lifelong Bonds', 'Heartwarming Smiles'
        ];
        const descriptions = [
            '"Namba first meet pani pesunadhu lab la tha and that day starts our frienship journy appo pic eathum eadukala so random pic tha adjust karooo."',
            '"Adventure na eathu solalam lab la adichukuvom mae athu tha solanum ila na practicals la paper exchange panikuvom mae athu solalam .So many laughs that still make me smile."',
            '"Neraya pesi irukom personlas share pani irukom happyness sadness nu ela moments laum irudhu irukom unforgetable na lab la combine class la na una pkavae vara nu soli last 20 min la ena kuputu ena dhiva avelo periya al ha nee kanduka kuda ila nu sanda potiyae athu and ena thoonga vidama distub panitu nee thoonguviyae athu mari neraya iruku ,Every memory with you is a treasure."',
            '"Laughter is the shortest distance between two people. ama neraya pesineraya sirichu irukom athula perticular la eathu solamudiyadhu elame special thaaa"',
            '"A sweet reminder of how much fun we have together. unaku job kedikura time un results ku wait pani confrim nu sona appo avelo happy ha irudhuchu athu oru special moment nu solalam ."',
            '"In the cookie of life, best friends are the chocolate chips.apro unaku niyabagam iruka thrla na unaku oru nick name vachu irudhan cutiepie nu still you are a cutiepie"',
            '"Time spent with you is time well spent.most of the memories lam lab la tha irukom avelo sanda ,avelo happy momentss also sad moments tooo"',
            '"Blessed to have you by my side through everything.And this is the only picture that we took pic together.Side by side or miles apart, real friends are always close to the heart."',
            '"Side by side or miles apart, real friends are always close to the heart."',
            '"Here\'s to the moments we\'ll never forget."'
        ];

        images.forEach((img, index) => {
            const emoji = emojis[index % emojis.length];
            const title = titles[index % titles.length];
            const desc = descriptions[index % descriptions.length];
            
            const card = document.createElement('div');
            card.className = 'memory-card reveal-item glass-card sketch-border';
            card.innerHTML = `
                <div class="memory-image-container">
                    <img src="assets/images/${encodeURIComponent(img)}" alt="${title}" loading="lazy">
                </div>
                <div class="memory-info">
                    <span class="memory-emoji">${emoji}</span>
                    <h3 class="memory-card-title">${title}</h3>
                    <p class="memory-card-desc">${desc}</p>
                </div>
            `;
            memoryGrid.appendChild(card);
        });
    }

    // 2. Render Masonry Gallery
    const masonryGallery = document.querySelector('.masonry-gallery');
    if (masonryGallery) {
        masonryGallery.innerHTML = '';
        const captions = [
            'Make sure that this smile never fade out 🌿', 'you ar cutiepie as always!🤗', 'Dont be fade out what ever happens i will always there for you dont forget🧸', 
            'I am luckey to have you as my dhosth ☀️', 'Dont forget to update whts going on your life😄', 'apo apo konjo brain use panu brain ku naladhuu🤭😂', 
            'And make sure that one day we went out side and eat together and recreate this kind of Sweet Moments 🌸', 'I wish you all the best for your future!🤗', 'Unbreakable Bond 🔗', 'A Forever Friendship ✨'
        ];

        images.forEach((img, index) => {
            const caption = captions[index % captions.length];
            const item = document.createElement('div');
            item.className = 'masonry-item reveal-item';
            item.innerHTML = `
                <img src="assets/images/${encodeURIComponent(img)}" alt="Scrapbook Memory" loading="lazy">
                <div class="masonry-caption">${caption}</div>
            `;
            masonryGallery.appendChild(item);
        });
    }

    // 3. Render Videos
    const videoGrid = document.querySelector('.video-grid');
    if (videoGrid) {
        videoGrid.innerHTML = '';
        const titles = [
            'Laughter 😁', 'Snaps & Songs 🎶', 'Giggles & Shenanigans 🤪', 
            'Silly Snaps  🤗', 'Silly Dances 💃', 'Joyful Journeys 🚀'
        ];
        const descriptions = [
            'Whispering about our futures and laughing until dawn.And i am a biggest fan of your keech keech laugh so keep that sime as always. ',
            'Snap la convo start agi inga varikum take over pana but ne streak break panita mental,and songs most ha kuthu patu pota namba rendu per kal um tharai la nikadhuuu .',
            'Capturing the pure chaos of our funniest interactions.And i always wonder how this brainless stupid girl survive 🤔🤭',
            'We share silly snaps and dances,Quiet moments where we found comfort in just being there. ',
            'Dancing like absolute fools with no cares in the world.Also i am a biggest fan for your dances and also i miss your dance moves so muchh.So recent ha eathachum dance video or old video irudhalum ok share panu..',
            'Every adventure is complete with your laughter.'
        ];

        videos.forEach((vid, index) => {
            const title = titles[index % titles.length];
            const desc = descriptions[index % descriptions.length];
            
            const card = document.createElement('div');
            card.className = 'video-card reveal-item glass-card sketch-border';
            card.innerHTML = `
                <div class="video-wrapper">
                    <video class="memory-video" loop preload="auto" controls>
                        <source src="assets/videos/${encodeURIComponent(vid)}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>
                    <div class="video-overlay-play">
                        <div class="play-icon-svg">
                            <svg viewBox="0 0 24 24" width="40" height="40" fill="currentColor">
                                <path d="M8 5v14l11-7z"/>
                            </svg>
                        </div>
                        <span class="play-text">Click to Play</span>
                    </div>
                </div>
                <div class="video-info">
                    <h3 class="video-card-title">${title}</h3>
                    <p class="video-card-desc">${desc}</p>
                </div>
            `;
            
            const video = card.querySelector('.memory-video');
            const wrapper = card.querySelector('.video-wrapper');
            
            video.addEventListener('play', () => {
                wrapper.classList.add('playing');
                document.querySelectorAll('.memory-video').forEach(otherVideo => {
                    if (otherVideo !== video && !otherVideo.paused) {
                        otherVideo.pause();
                    }
                });
            });
            
            video.addEventListener('pause', () => {
                wrapper.classList.remove('playing');
            });

            wrapper.addEventListener('click', (e) => {
                // If clicked control bar at bottom, let browser handle it
                if (e.offsetY > wrapper.clientHeight - 40) return;
                
                if (video.paused) {
                    video.play().catch(err => console.log("Video play failed:", err));
                } else {
                    video.pause();
                }
            });
            
            videoGrid.appendChild(card);
        });
    }
}

// Start loading media immediately
loadDynamicMedia();

