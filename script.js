// Drum Kit - Web Development 2

var audioCtx = null;

// makes a short burst of white noise (used for snare, hihat, clap)
function makeNoise(duration) {
    var bufferSize = Math.floor(audioCtx.sampleRate * duration);
    var buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }
    var noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    return noise;
}

// plays a tone that drops in pitch (kick, toms)
function playTone(startFreq, endFreq, length, volume) {
    var now = audioCtx.currentTime;
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + length);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + length);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + length);
}

// plays noise through a filter (snare, hihat, clap, crash)
function playNoise(length, filterType, filterFreq, volume) {
    var now = audioCtx.currentTime;
    var noise = makeNoise(length);
    var filter = audioCtx.createBiquadFilter();
    var gain = audioCtx.createGain();

    filter.type = filterType;
    filter.frequency.value = filterFreq;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + length);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    noise.start(now);
}

// all the sounds
var sounds = {
    kick: function () {
        playTone(150, 40, 0.5, 1);
    },
    snare: function () {
        playNoise(0.2, "highpass", 1000, 0.8);
        playTone(200, 100, 0.1, 0.5);
    },
    hihat: function () {
        playNoise(0.05, "highpass", 7000, 0.6);
    },
    openhat: function () {
        playNoise(0.4, "highpass", 6000, 0.5);
    },
    clap: function () {
        playNoise(0.05, "bandpass", 1500, 0.8);
        setTimeout(function () { playNoise(0.05, "bandpass", 1500, 0.8); }, 30);
        setTimeout(function () { playNoise(0.15, "bandpass", 1500, 0.8); }, 60);
    },
    tom: function () {
        playTone(220, 100, 0.3, 0.9);
    },
    lowtom: function () {
        playTone(140, 60, 0.4, 0.9);
    },
    rim: function () {
        playTone(800, 400, 0.05, 0.6);
        playNoise(0.03, "highpass", 3000, 0.4);
    },
    crash: function () {
        playNoise(1.2, "highpass", 4000, 0.6);
    },
    cowbell: function () {
        playTone(800, 780, 0.3, 0.5);
        playTone(540, 530, 0.3, 0.5);
    },
    shaker: function () {
        playNoise(0.12, "highpass", 5000, 0.5);
    },
    tambourine: function () {
        playNoise(0.3, "highpass", 8000, 0.6);
        playTone(3000, 2800, 0.1, 0.2);
    }
};

var drums = document.querySelectorAll(".drum");
var lastPlayed = document.getElementById("last-played");

// play a drum + make it light up
function playDrum(drumElement) {
    // make the audio context the first time a drum is played
    if (audioCtx === null) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    var soundName = drumElement.dataset.sound;

    // wait until the audio is running, then play the sound
    audioCtx.resume().then(function () {
        sounds[soundName]();
    });

    drumElement.classList.add("playing");
    setTimeout(function () {
        drumElement.classList.remove("playing");
    }, 100);

    lastPlayed.textContent = "Last played: " + drumElement.querySelector(".name").textContent;
}

// click support
for (var i = 0; i < drums.length; i++) {
    drums[i].addEventListener("click", function () {
        playDrum(this);
    });
}

// keyboard support
document.addEventListener("keydown", function (event) {
    var key = event.key.toUpperCase();
    for (var i = 0; i < drums.length; i++) {
        if (drums[i].dataset.key === key) {
            playDrum(drums[i]);
        }
    }
});