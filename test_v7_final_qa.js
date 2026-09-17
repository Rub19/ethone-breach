/**
 * ETHONE: BREACH - Master V7 Automated Verification & QA Suite
 * Tests full V7 feature set, 100% i18n key parity, DOM data-i18n validity,
 * exploit notices, service ratings, StorageManager migration, and reactive getters.
 */

const fs = require('fs');
const path = require('path');

const projectRoot = __dirname;

console.log('====================================================');
console.log('ETHONE: BREACH V7 - FINAL PRODUCTION POLISH & QA');
console.log('====================================================\n');

// 1. Mock minimal browser environment
const window = {
    addEventListener: () => {},
    localStorage: {
        _store: {},
        getItem: function(k) { return this._store[k] || null; },
        setItem: function(k, v) { this._store[k] = String(v); },
        removeItem: function(k) { delete this._store[k]; },
        clear: function() { this._store = {}; }
    }
};
global.window = window;
global.localStorage = window.localStorage;

// Load i18n
require(path.join(projectRoot, 'js/i18n/i18n.js'));
require(path.join(projectRoot, 'js/i18n/fr.js'));
require(path.join(projectRoot, 'js/i18n/en.js'));

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
    totalTests++;
    if (condition) {
        console.log(`  ✓ PASS: ${message}`);
        passedTests++;
    } else {
        console.error(`  ✗ FAIL: ${message}`);
        process.exitCode = 1;
    }
}

// ----------------------------------------------------
// [TEST GROUP 1] Version and Metadata Verification
// ----------------------------------------------------
console.log('[TEST GROUP 1] Version and Metadata Verification');
const frMeta = window.i18nManager.locales.fr;
const enMeta = window.i18nManager.locales.en;

assert(frMeta && frMeta.common && frMeta.common.version === 'v7.0.0', 'French catalog version is v7.0.0');
assert(enMeta && enMeta.common && enMeta.common.version === 'v7.0.0', 'English catalog version is v7.0.0');

// ----------------------------------------------------
// [TEST GROUP 2] Locale Catalogs & Strict Key Parity
// ----------------------------------------------------
console.log('\n[TEST GROUP 2] Locale Catalogs & Strict Key Parity');
function getKeys(obj, prefix = '') {
    let keys = [];
    for (let k in obj) {
        const full = prefix ? `${prefix}.${k}` : k;
        if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
            keys = keys.concat(getKeys(obj[k], full));
        } else {
            keys.push(full);
        }
    }
    return keys;
}

const frKeys = getKeys(frMeta).sort();
const enKeys = getKeys(enMeta).sort();

console.log(`  Total French keys: ${frKeys.length}`);
console.log(`  Total English keys: ${enKeys.length}`);

const missingInEn = frKeys.filter(k => !enKeys.includes(k));
const missingInFr = enKeys.filter(k => !frKeys.includes(k));

assert(frKeys.length === enKeys.length, `Key counts match exactly (${frKeys.length})`);
assert(missingInEn.length === 0, `All French keys present in English (missing: ${missingInEn.length})`);
assert(missingInFr.length === 0, `All English keys present in French (missing: ${missingInFr.length})`);

// ----------------------------------------------------
// [TEST GROUP 3] Exploit Notices & Stage Banner i18n
// ----------------------------------------------------
console.log('\n[TEST GROUP 3] Exploit Notices & Stage Banner i18n');
const exploits = ['overclock', 'icebreaker', 'cryptoworm', 'packetsniffer', 'empburst'];
exploits.forEach(ex => {
    window.i18nManager.setLocale('fr');
    const frText = window.t('hud.exploitNotices.' + ex);
    window.i18nManager.setLocale('en');
    const enText = window.t('hud.exploitNotices.' + ex);

    assert(frText && !frText.startsWith('hud.exploitNotices'), `FR notice for '${ex}' exists: "${frText}"`);
    assert(enText && !enText.startsWith('hud.exploitNotices'), `EN notice for '${ex}' exists: "${enText}"`);
    assert(frText !== enText, `Notice for '${ex}' is localized and distinct between FR and EN`);
});

assert(window.t('hud.recursiveDepth') === 'RECURSIVE DEPTH', 'EN recursiveDepth banner text is correct');
window.i18nManager.setLocale('fr');
assert(window.t('hud.recursiveDepth') === 'STRATE RÉCURSIVE', 'FR recursiveDepth banner text is correct');
assert(window.t('hud.stageLabel') === 'PROGRESSION', 'FR stageLabel text is correct');
window.i18nManager.setLocale('en');
assert(window.t('hud.stageLabel') === 'PROGRESS', 'EN stageLabel text is correct');

// Trace format check
window.i18nManager.setLocale('fr');
assert(window.t('hud.trace', { pct: '45%' }) === 'DÉTECTION TRACE (45%)', 'FR trace format interpolates properly');
window.i18nManager.setLocale('en');
assert(window.t('hud.trace', { pct: '45%' }) === 'TRACE DETECTION (45%)', 'EN trace format interpolates properly');

// ----------------------------------------------------
// [TEST GROUP 4] Service Ratings & StorageManager
// ----------------------------------------------------
console.log('\n[TEST GROUP 4] Service Ratings & StorageManager');
const ratings = ['initiate', 'analyst', 'intruder', 'elite', 'architect', 'legend'];
ratings.forEach(r => {
    window.i18nManager.setLocale('fr');
    const frRating = window.t('ranks.serviceRatings.' + r);
    window.i18nManager.setLocale('en');
    const enRating = window.t('ranks.serviceRatings.' + r);

    assert(frRating && !frRating.startsWith('ranks.serviceRatings'), `FR service rating for '${r}' exists: "${frRating}"`);
    assert(enRating && !enRating.startsWith('ranks.serviceRatings'), `EN service rating for '${r}' exists: "${enRating}"`);
    assert(frRating !== enRating, `Rating '${r}' is distinct across FR/EN: "${frRating}" vs "${enRating}"`);
});

require(path.join(projectRoot, 'js/storage.js'));
const storage = window.storageManager;
assert(storage.data.profile.ratingKey === 'initiate', 'Default storage profile contains ratingKey=initiate');

// Test level progression rating updates
const levelTests = [
    { lvl: 1, expectedKey: 'initiate' },
    { lvl: 4, expectedKey: 'analyst' },
    { lvl: 7, expectedKey: 'intruder' },
    { lvl: 10, expectedKey: 'elite' },
    { lvl: 15, expectedKey: 'architect' },
    { lvl: 20, expectedKey: 'legend' }
];

levelTests.forEach(lt => {
    storage.data.profile.level = lt.lvl;
    storage.updateRating();
    assert(storage.data.profile.ratingKey === lt.expectedKey, `Level ${lt.lvl} maps to ratingKey=${lt.expectedKey}`);
});

// ----------------------------------------------------
// [TEST GROUP 5] Missions Data & Reactive Getters
// ----------------------------------------------------
console.log('\n[TEST GROUP 5] Missions Data & Reactive Getters');
require(path.join(projectRoot, 'js/missions.js'));
assert(Array.isArray(window.MISSIONS_DATA) && window.MISSIONS_DATA.length === 20, 'All 20 campaign missions loaded');

const m01 = window.MISSIONS_DATA.find(m => m.id === 'M01');
window.i18nManager.setLocale('fr');
const frM01 = m01.title;
window.i18nManager.setLocale('en');
const enM01 = m01.title;
assert(frM01 === 'Relais municipal 404' && enM01 === 'Municipal Relay 404', `M01 reactive title switch works (FR: "${frM01}" / EN: "${enM01}")`);

// ----------------------------------------------------
// [TEST GROUP 6] Shop, Themes, Titles, Achievements
// ----------------------------------------------------
console.log('\n[TEST GROUP 6] Shop, Themes, Titles, Achievements');
require(path.join(projectRoot, 'js/shop.js'));
require(path.join(projectRoot, 'js/achievements.js'));

const shopMgr = window.shopManager;
assert(shopMgr.catalog.length === 5, 'Arsenal catalog contains 5 cyber-tools');
assert(shopMgr.themes.length === 4, 'Themes catalog contains 4 palettes');
assert(shopMgr.titles.length === 4, 'Titles catalog contains 4 operator titles');

// Check title reactive name
const apexTitle = shopMgr.titles.find(t => t.id === 'APEX_ZERO');
window.i18nManager.setLocale('fr');
const frApex = apexTitle.name;
window.i18nManager.setLocale('en');
const enApex = apexTitle.name;
assert(frApex === 'Auditeur autonome' && enApex === 'Autonomous Auditor', `APEX_ZERO title reactive switch works (FR: "${frApex}" / EN: "${enApex}")`);

// ----------------------------------------------------
// [TEST GROUP 7] index.html DOM Attribute Resolution
// ----------------------------------------------------
console.log('\n[TEST GROUP 7] index.html DOM Attribute Resolution');
const htmlContent = fs.readFileSync(path.join(projectRoot, 'index.html'), 'utf8');

const i18nAttrs = ['data-i18n', 'data-i18n-html', 'data-i18n-aria', 'data-i18n-title', 'data-i18n-placeholder'];
const usedKeys = [];

i18nAttrs.forEach(attr => {
    const regex = new RegExp(attr + '="([^"]+)"', 'g');
    let match;
    while ((match = regex.exec(htmlContent)) !== null) {
        usedKeys.push({ attr, key: match[1] });
    }
});

console.log(`  Found ${usedKeys.length} localized attribute instances in index.html`);
let domMissingCount = 0;

usedKeys.forEach(({ attr, key }) => {
    const frVal = window.i18nManager.resolvePath(frMeta, key);
    const enVal = window.i18nManager.resolvePath(enMeta, key);
    if (frVal === undefined || enVal === undefined) {
        console.error(`  ✗ Missing translation for [${attr}="${key}"] (FR: ${frVal !== undefined}, EN: ${enVal !== undefined})`);
        domMissingCount++;
    }
});

assert(domMissingCount === 0, `All index.html localization attributes resolve in both FR and EN (missing: ${domMissingCount})`);

// ----------------------------------------------------
// [TEST GROUP 8] Codebase Cleanliness Audit
// ----------------------------------------------------
console.log('\n[TEST GROUP 8] Codebase Cleanliness Audit');
const legacyMatches = [];
function auditDir(dir) {
    fs.readdirSync(dir).forEach(f => {
        if (f.startsWith('.') || f.startsWith('test_')) return;
        const full = path.join(dir, f);
        if (fs.statSync(full).isDirectory()) auditDir(full);
        else if (f.endsWith('.js') || f.endsWith('.html') || f.endsWith('.css') || f.endsWith('.md')) {
            const lines = fs.readFileSync(full, 'utf8').split('\n');
            lines.forEach((line, idx) => {
                if (/V[456]\b|v[456]\.0/i.test(line)) {
                    legacyMatches.push({ file: path.relative(projectRoot, full), line: idx + 1, text: line.trim() });
                }
            });
        }
    });
}
auditDir(projectRoot);

assert(legacyMatches.length === 0, `Zero legacy version comments (V4/V5/V6) remain across production files (found: ${legacyMatches.length})`);
if (legacyMatches.length > 0) {
    console.error('Legacy matches:', legacyMatches);
}

// ----------------------------------------------------
// SUMMARY
// ----------------------------------------------------
console.log('\n====================================================');
console.log(`TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log('====================================================\n');

if (passedTests === totalTests) {
    console.log('>>> ETHONE: BREACH V7 QA SUITE PASSED WITH 100% SUCCESS! <<<');
    process.exit(0);
} else {
    console.error('>>> SOME QA CHECKS FAILED <<<');
    process.exit(1);
}
