/**
 * ETHONE: BREACH - Mini-Game 5: Node Routing V7
 * Network conduit rotation & circuit flow logic with i18n.
 */
class NodesGame {
    constructor() {
        this.container = null;
        this.onComplete = null;
        this.onFail = null;
        this.cols = 4;
        this.rows = 3;
        this.nodes = [];
        this.source = { r: 1, c: 0 };
        this.target = { r: 1, c: 3 };
        this.flowEstablished = false;
    }

    start(container, config, onComplete, onFail) {
        this.container = container;
        this.onComplete = onComplete;
        this.onFail = onFail;
        this.cols = config.gridWidth || 4;
        this.rows = config.gridHeight || 3;
        this.source = { r: 1, c: 0 };
        this.target = { r: 1, c: this.cols - 1 };
        this.flowEstablished = false;

        this.generateCircuit();
        this.render();
    }

    generateCircuit() {
        this.nodes = [];
        for (let r = 0; r < this.rows; r++) {
            this.nodes[r] = [];
            for (let c = 0; c < this.cols; c++) {
                this.nodes[r][c] = {
                    type: 'line',
                    rotation: 0,
                    isPowered: false,
                    isSource: (r === this.source.r && c === this.source.c),
                    isTarget: (r === this.target.r && c === this.target.c)
                };
            }
        }

        const path = [{ r: this.source.r, c: this.source.c }];
        let cur = { ...this.source };
        while (cur.c < this.target.c || cur.r !== this.target.r) {
            if (cur.c < this.target.c && Math.random() > 0.4) {
                cur.c++;
            } else if (cur.r < this.target.r) {
                cur.r++;
            } else if (cur.r > this.target.r) {
                cur.r--;
            } else {
                cur.c++;
            }
            path.push({ ...cur });
        }

        for (let i = 0; i < path.length; i++) {
            const prev = path[i - 1];
            const cur = path[i];
            const next = path[i + 1];

            const dirs = new Set();
            if (prev) {
                if (prev.r < cur.r) dirs.add('T');
                if (prev.r > cur.r) dirs.add('B');
                if (prev.c < cur.c) dirs.add('L');
                if (prev.c > cur.c) dirs.add('R');
            } else {
                dirs.add('L');
            }

            if (next) {
                if (next.r < cur.r) dirs.add('T');
                if (next.r > cur.r) dirs.add('B');
                if (next.c < cur.c) dirs.add('L');
                if (next.c > cur.c) dirs.add('R');
            } else {
                dirs.add('R');
            }

            this.assignPipeForDirections(this.nodes[cur.r][cur.c], Array.from(dirs));
        }

        const types = ['line', 'corner', 'tee'];
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (!path.some(p => p.r === r && p.c === c)) {
                    this.nodes[r][c].type = types[Math.floor(Math.random() * types.length)];
                    this.nodes[r][c].rotation = [0, 90, 180, 270][Math.floor(Math.random() * 4)];
                } else {
                    const scramble = (Math.floor(Math.random() * 3) + 1) * 90;
                    this.nodes[r][c].rotation = (this.nodes[r][c].rotation + scramble) % 360;
                }
            }
        }

        this.calculateFlow();
    }

    assignPipeForDirections(node, dirs) {
        if (dirs.length === 2) {
            const [d1, d2] = dirs;
            if ((d1 === 'T' && d2 === 'B') || (d1 === 'B' && d2 === 'T')) {
                node.type = 'line';
                node.rotation = 0;
            } else if ((d1 === 'L' && d2 === 'R') || (d1 === 'R' && d2 === 'L')) {
                node.type = 'line';
                node.rotation = 90;
            } else if (dirs.includes('T') && dirs.includes('R')) {
                node.type = 'corner';
                node.rotation = 0;
            } else if (dirs.includes('R') && dirs.includes('B')) {
                node.type = 'corner';
                node.rotation = 90;
            } else if (dirs.includes('B') && dirs.includes('L')) {
                node.type = 'corner';
                node.rotation = 180;
            } else {
                node.type = 'corner';
                node.rotation = 270;
            }
        } else {
            node.type = 'tee';
            node.rotation = 0;
        }
    }

    getConnections(node) {
        const rot = node.rotation;
        const conns = { T: false, R: false, B: false, L: false };

        if (node.type === 'line') {
            if (rot === 0 || rot === 180) { conns.T = true; conns.B = true; }
            else { conns.L = true; conns.R = true; }
        } else if (node.type === 'corner') {
            if (rot === 0) { conns.T = true; conns.R = true; }
            else if (rot === 90) { conns.R = true; conns.B = true; }
            else if (rot === 180) { conns.B = true; conns.L = true; }
            else { conns.L = true; conns.T = true; }
        } else if (node.type === 'tee') {
            if (rot === 0) { conns.L = true; conns.T = true; conns.R = true; }
            else if (rot === 90) { conns.T = true; conns.R = true; }
            else if (rot === 180) { conns.B = true; conns.L = true; }
            else { conns.B = true; conns.L = true; conns.T = true; }
        }

        return conns;
    }

    calculateFlow() {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                this.nodes[r][c].isPowered = false;
            }
        }

        const srcNode = this.nodes[this.source.r][this.source.c];
        srcNode.isPowered = true;

        const queue = [srcNode];

        while (queue.length > 0) {
            const cur = queue.shift();
            const curConns = this.getConnections(cur);

            const neighbors = [
                { r: cur.r - 1, c: cur.c, fromDir: 'B', toDir: 'T' },
                { r: cur.r + 1, c: cur.c, fromDir: 'T', toDir: 'B' },
                { r: cur.r, c: cur.c - 1, fromDir: 'R', toDir: 'L' },
                { r: cur.r, c: cur.c + 1, fromDir: 'L', toDir: 'R' }
            ];

            for (const n of neighbors) {
                if (n.r >= 0 && n.r < this.rows && n.c >= 0 && n.c < this.cols) {
                    const nextNode = this.nodes[n.r][n.c];
                    const nextConns = this.getConnections(nextNode);

                    if (curConns[n.toDir] && nextConns[n.fromDir]) {
                        if (!nextNode.isPowered) {
                            nextNode.isPowered = true;
                            queue.push(nextNode);
                        }
                    }
                }
            }
        }

        const targetNode = this.nodes[this.target.r][this.target.c];
        if (targetNode.isPowered && !this.flowEstablished) {
            this.flowEstablished = true;
            setTimeout(() => {
                if (window.soundEngine) window.soundEngine.playStageComplete();
                if (this.onComplete) this.onComplete(350);
            }, 350);
        }
    }

    rotateNode(r, c) {
        if (this.flowEstablished) return;
        const node = this.nodes[r][c];
        node.rotation = (node.rotation + 90) % 360;
        if (window.soundEngine) window.soundEngine.playClick();
        this.calculateFlow();
        this.render();
    }

    render() {
        const t = (k, p) => window.t ? window.t(k, p) : k;

        this.container.innerHTML = `
            <div class="mg-nodes">
                <div class="mg-header">
                    <div class="mg-instruction">
                        ${t('minigames.nodes.instruction')}
                    </div>
                    <div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-muted); margin-top: 4px;">
                        ${t('minigames.nodes.flowLabel')} <span class="${this.flowEstablished ? 'status-locked' : ''}" style="color: ${this.flowEstablished ? 'var(--status-success)' : 'var(--text-muted)'}; font-weight: 700;">
                            ${this.flowEstablished ? (t('minigames.nodes.flowActive') + ' ✓') : t('minigames.nodes.flowBroken')}
                        </span>
                    </div>
                </div>

                <div class="nodes-board-wrapper" style="--cols: ${this.cols}; --rows: ${this.rows}" role="grid" aria-label="${t('minigames.nodes.gridAria')}">
                    ${this.renderBoardHtml()}
                </div>
            </div>
        `;

        this.bindEvents();
    }

    renderBoardHtml() {
        const t = (k, p) => window.t ? window.t(k, p) : k;
        let html = '';
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const node = this.nodes[r][c];
                let tag = '';
                if (node.isSource) tag = 'IN';
                else if (node.isTarget) tag = 'OUT';

                html += `
                    <button class="node-cell ${node.isPowered ? 'powered' : ''} ${node.isSource ? 'source' : ''} ${node.isTarget ? 'target' : ''}"
                            data-r="${r}" data-c="${c}"
                            style="--rot: ${node.rotation}deg"
                            aria-label="${t('minigames.nodes.nodeButtonAria', { r: r + 1, c: c + 1, type: node.type, rot: node.rotation })}">
                        <div class="node-pipe-shape pipe-${node.type}"></div>
                        ${tag ? `<span class="node-tag">${tag}</span>` : ''}
                    </button>
                `;
            }
        }
        return html;
    }

    bindEvents() {
        const cells = this.container.querySelectorAll('.node-cell');
        cells.forEach(btn => {
            btn.addEventListener('click', () => {
                const r = parseInt(btn.getAttribute('data-r'));
                const c = parseInt(btn.getAttribute('data-c'));
                this.rotateNode(r, c);
            });
        });
    }

    cleanup() {}
}

window.NodesGame = NodesGame;
