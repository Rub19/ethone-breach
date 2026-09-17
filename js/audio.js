/**
 * ETHONE: BREACH - Audio Engine V7
 * Cinematic, filtered sound synthesis via native Web Audio API.
 * Polished, non-abrasive, tactile sound feedback and ambient drone.
 */
class SoundEngine {
    constructor() {
        this.ctx = null;
        this.sfxEnabled = true;
        this.musicEnabled = true;
        this.ambientGain = null;
        this.ambientOsc1 = null;
        this.ambientOsc2 = null;
        this.isAmbientPlaying = false;
        this.volume = 0.5;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        // Sync with storage if available
        if (window.storageManager && window.storageManager.data && window.storageManager.data.settings) {
            this.sfxEnabled = window.storageManager.data.settings.sfx !== false;
            this.musicEnabled = window.storageManager.data.settings.music !== false;
        }
    }

    ensureContext() {
        this.init();
        return this.ctx && this.ctx.state === 'running';
    }

    playClick() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.02);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, now);

        gain.gain.setValueAtTime(0.08 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.025);
    }

    playHover() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(800, now + 0.015);

        gain.gain.setValueAtTime(0.02 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.015);
    }

    playKeystroke() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        const freqs = [500, 650, 750, 850];
        const freq = freqs[Math.floor(Math.random() * freqs.length)];

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1200, now);

        gain.gain.setValueAtTime(0.03 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.018);
    }

    playSuccess() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        // Warm cinematic triad in D major (D4, F#4, A4, D5)
        const chord = [293.66, 369.99, 440.00, 587.33];

        chord.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.04);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(2000, now);

            gain.gain.setValueAtTime(0, now + idx * 0.04);
            gain.gain.linearRampToValueAtTime(0.1 * this.volume, now + idx * 0.04 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.3);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + idx * 0.04);
            osc.stop(now + idx * 0.04 + 0.3);
        });
    }

    playStageComplete() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const notes = [329.63, 440.00, 554.37, 659.25]; // E4, A4, C#5, E5

        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now + i * 0.06);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1600, now);

            gain.gain.setValueAtTime(0, now + i * 0.06);
            gain.gain.linearRampToValueAtTime(0.12 * this.volume, now + i * 0.06 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + i * 0.06);
            osc.stop(now + i * 0.06 + 0.35);
        });
    }

    playAlarm() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        // Round sub-bass thud rather than piercing shriek
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(60, now + 0.22);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(350, now);

        gain.gain.setValueAtTime(0.22 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.22);
    }

    playError() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.linearRampToValueAtTime(100, now + 0.15);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(280, now);

        gain.gain.setValueAtTime(0.15 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.18);
    }

    playExploitUsed() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.18);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, now);

        gain.gain.setValueAtTime(0.14 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.2);
    }

    playPersonalBest() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        // Ascending crystalline arpeggio: C5, E5, G5, C6
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const filter = this.ctx.createBiquadFilter();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.06);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(3200, now);

            gain.gain.setValueAtTime(0, now + idx * 0.06);
            gain.gain.linearRampToValueAtTime(0.12 * this.volume, now + idx * 0.06 + 0.015);
            gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.06 + 0.45);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now + idx * 0.06);
            osc.stop(now + idx * 0.06 + 0.45);
        });
    }

    playDepthUp() {
        if (!this.sfxEnabled || !this.ensureContext()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.25);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, now);

        gain.gain.setValueAtTime(0.12 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.28);
    }

    startAmbientDrone() {
        if (!this.musicEnabled || this.isAmbientPlaying || !this.ensureContext()) return;
        try {
            const now = this.ctx.currentTime;
            this.ambientGain = this.ctx.createGain();
            this.ambientGain.gain.setValueAtTime(0.0001, now);
            this.ambientGain.gain.linearRampToValueAtTime(0.04 * this.volume, now + 1.5);

            this.ambientOsc1 = this.ctx.createOscillator();
            this.ambientOsc1.type = 'sine';
            this.ambientOsc1.frequency.setValueAtTime(65.41, now); // C2

            this.ambientOsc2 = this.ctx.createOscillator();
            this.ambientOsc2.type = 'triangle';
            this.ambientOsc2.frequency.setValueAtTime(130.81, now); // C3

            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(180, now);

            // Subtle slow breathing filter
            const lfo = this.ctx.createOscillator();
            const lfoGain = this.ctx.createGain();
            lfo.frequency.setValueAtTime(0.12, now);
            lfoGain.gain.setValueAtTime(40, now);
            lfo.connect(lfoGain);
            lfoGain.connect(filter.frequency);
            lfo.start(now);

            this.ambientOsc1.connect(filter);
            this.ambientOsc2.connect(filter);
            filter.connect(this.ambientGain);
            this.ambientGain.connect(this.ctx.destination);

            this.ambientOsc1.start(now);
            this.ambientOsc2.start(now);
            this.isAmbientPlaying = true;
        } catch (e) {
            console.warn('Ambient audio postponed:', e);
        }
    }

    stopAmbientDrone() {
        if (!this.isAmbientPlaying || !this.ambientGain || !this.ctx) return;
        try {
            const now = this.ctx.currentTime;
            this.ambientGain.gain.linearRampToValueAtTime(0.0001, now + 0.3);
            setTimeout(() => {
                try {
                    if (this.ambientOsc1) this.ambientOsc1.stop();
                    if (this.ambientOsc2) this.ambientOsc2.stop();
                } catch(e){}
                this.isAmbientPlaying = false;
            }, 350);
        } catch(e) {
            this.isAmbientPlaying = false;
        }
    }

    toggleSfx() {
        this.sfxEnabled = !this.sfxEnabled;
        if (window.storageManager) {
            window.storageManager.data.settings.sfx = this.sfxEnabled;
            window.storageManager.save();
        }
        return this.sfxEnabled;
    }

    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (window.storageManager) {
            window.storageManager.data.settings.music = this.musicEnabled;
            window.storageManager.save();
        }
        if (this.musicEnabled) {
            this.startAmbientDrone();
        } else {
            this.stopAmbientDrone();
        }
        return this.musicEnabled;
    }
}

window.soundEngine = new SoundEngine();
