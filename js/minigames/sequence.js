/**
 * ETHONE: BREACH - Mini-Game 4: Sequence Analysis V7
 * Pattern recognition, register math, and deduction with i18n.
 */
class SequenceGame {
    constructor() {
        this.container = null;
        this.onComplete = null;
        this.onFail = null;
        this.currentSequence = [];
        this.correctAnswer = null;
        this.options = [];
        this.ruleKey = '';
        this.ruleParams = {};
        this.keyHandler = null;
    }

    get ruleExplanation() {
        const t = (k, p) => window.t ? window.t(k, p) : k;
        if (!this.ruleKey) return '';
        return t(this.ruleKey, this.ruleParams);
    }

    start(container, config, onComplete, onFail) {
        this.container = container;
        this.onComplete = onComplete;
        this.onFail = onFail;

        this.generateSequence(config.sequenceType || 'arithmetic');
        this.render();
        this.bindEvents();
    }

    generateSequence(type) {
        let terms = [];
        let nextVal = 0;
        let distractors = [];

        if (type === 'fibonacci') {
            const a = Math.floor(1 + Math.random() * 3);
            const b = Math.floor(a + Math.random() * 4);
            const seq = [a, b, a + b, a + 2 * b, 2 * a + 3 * b];
            terms = [seq[0], seq[1], seq[2], seq[3]];
            nextVal = seq[4];
            this.ruleKey = 'minigames.sequence.rules.fibonacci';
            this.ruleParams = {};
            distractors = [nextVal - 2, nextVal + 3, nextVal + 5];

        } else if (type === 'geometric') {
            const start = Math.floor(2 + Math.random() * 3);
            const ratio = 2;
            terms = [start, start * ratio, start * ratio * 2, start * ratio * 3];
            nextVal = start * ratio * 4;
            this.ruleKey = 'minigames.sequence.rules.geometric';
            this.ruleParams = { ratio };
            distractors = [nextVal - 4, nextVal + 4, nextVal * 2];

        } else if (type === 'binary_shift') {
            const bitPatterns = [
                { seq: ['0001', '0010', '0100', '1000'], ans: '10000', distractors: ['0000', '1100', '0011'] },
                { seq: ['1110', '1100', '1000'], ans: '0000', distractors: ['0100', '1111', '0001'] },
                { seq: ['0101', '1010', '0101'], ans: '1010', distractors: ['1111', '0000', '1001'] },
                { seq: ['0011', '0110', '1100'], ans: '1001', distractors: ['1110', '0001', '1111'] }
            ];
            const chosen = bitPatterns[Math.floor(Math.random() * bitPatterns.length)];
            terms = chosen.seq;
            nextVal = chosen.ans;
            distractors = chosen.distractors;
            this.ruleKey = 'minigames.sequence.rules.bitShift';
            this.ruleParams = {};

        } else {
            const start = Math.floor(10 + Math.random() * 40);
            const step = Math.floor(3 + Math.random() * 9);
            terms = [start, start + step, start + step * 2, start + step * 3];
            nextVal = start + step * 4;
            this.ruleKey = 'minigames.sequence.rules.arithmetic';
            this.ruleParams = { step };
            distractors = [nextVal - 2, nextVal + step, nextVal - step];
        }

        this.currentSequence = terms;
        this.correctAnswer = String(nextVal);
        const allOpts = [this.correctAnswer, ...distractors.map(d => String(d))];
        this.options = Array.from(new Set(allOpts)).sort(() => 0.5 - Math.random());
        while (this.options.length < 4) {
            this.options.push(String(parseInt(this.correctAnswer) + this.options.length * 3 || '0xFF'));
        }
    }

    render() {
        const t = (k, p) => window.t ? window.t(k, p) : k;

        this.container.innerHTML = `
            <div class="mg-sequence">
                <div class="mg-header">
                    <div class="mg-instruction">
                        ${t('minigames.sequence.instruction')}
                    </div>
                    <div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); margin-top: 4px;">
                        ${this.ruleExplanation}
                    </div>
                </div>

                <div class="sequence-display-strip">
                    ${this.currentSequence.map((val, idx) => `
                        <div class="seq-card">
                            <span class="seq-idx">#0${idx + 1}</span>
                            <span class="seq-val">${val}</span>
                        </div>
                        <span class="seq-connector">➔</span>
                    `).join('')}
                    <div class="seq-card seq-target">
                        <span class="seq-idx">#0${this.currentSequence.length + 1}</span>
                        <span class="seq-val" style="color: var(--ethone-violet-light);">?</span>
                    </div>
                </div>

                <div class="sequence-options-grid">
                    ${this.options.map((opt, idx) => `
                        <button class="btn-seq-option" data-val="${opt}" data-key="${idx + 1}">
                            <span class="opt-key">[${idx + 1}]</span>
                            <span class="opt-val">${opt}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    bindEvents() {
        const buttons = this.container.querySelectorAll('.btn-seq-option');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                const val = btn.getAttribute('data-val');
                this.checkAnswer(val, btn);
            });
        });

        this.keyHandler = (e) => {
            const keyNum = parseInt(e.key);
            if (keyNum >= 1 && keyNum <= this.options.length) {
                const targetBtn = this.container.querySelector(`[data-key="${keyNum}"]`);
                if (targetBtn) {
                    const val = targetBtn.getAttribute('data-val');
                    this.checkAnswer(val, targetBtn);
                }
            }
        };
        window.addEventListener('keydown', this.keyHandler);
    }

    checkAnswer(val, btn) {
        if (val === this.correctAnswer) {
            btn.classList.add('correct');
            if (window.soundEngine) window.soundEngine.playStageComplete();
            this.cleanup();
            setTimeout(() => {
                if (this.onComplete) this.onComplete(260);
            }, 300);
        } else {
            btn.classList.add('wrong');
            setTimeout(() => btn.classList.remove('wrong'), 400);
            if (window.soundEngine) window.soundEngine.playAlarm();
            if (window.gameManager) window.gameManager.penalizeTrace(15);
        }
    }

    cleanup() {
        if (this.keyHandler) {
            window.removeEventListener('keydown', this.keyHandler);
            this.keyHandler = null;
        }
    }
}

window.SequenceGame = SequenceGame;
