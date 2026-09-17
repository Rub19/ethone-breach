/**
 * ETHONE: BREACH - Master V4 Automated Verification Suite
 * Tests i18n, key parity, reactive getters, daily challenge determinism, and DOM data-i18n validity.
 */

const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('ETHONE: BREACH V4 - VERIFICATION SUITE');
console.log('====================================================\n');

// 1. Mock minimal browser environment
const window = {
    addEventListener: () => {},
    localStorage: {
        _store: {},
        getItem(k) { return this._store[k] || null; },
        setItem(k, v) { this._store[k] = String(v); },
        removeItem(k) { delete this._store[k]; }
    }
};
global.window = window;
global.localStorage = window.localStorage;
global.document = {
    documentElement: { lang: 'fr' },
    addEventListener: () => {},
    querySelectorAll: () => [],
    getElementById: () => null
};

// 2. Load i18n modules
require('./js/i18n/i18n.js');
require('./js/i18n/fr.js');
require('./js/i18n/en.js');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
    totalTests++;
    if (condition) {
        passedTests++;
        console.log(`  ✓ PASS: ${message}`);
    } else {
        console.error(`  ✗ FAIL: ${message}`);
        process.exitCode = 1;
    }
}

// ----------------------------------------------------------------------------
// TEST 1: Catalog Key Parity
// ----------------------------------------------------------------------------
console.log('[TEST GROUP 1] Locale Catalogs & Key Parity');
const frCatalog = window.i18nManager.locales['fr'];
const enCatalog = window.i18nManager.locales['en'];

assert(!!frCatalog, 'French catalog is registered');
assert(!!enCatalog, 'English catalog is registered');

function getAllKeys(obj, prefix = '') {
    let keys = [];
    for (const k of Object.keys(obj)) {
        const fullKey = prefix ? `${prefix}.${k}` : k;
        if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
            keys = keys.concat(getAllKeys(obj[k], fullKey));
        } else {
            keys.push(fullKey);
        }
    }
    return keys;
}

const frKeys = new Set(getAllKeys(frCatalog));
const enKeys = new Set(getAllKeys(enCatalog));

console.log(`  Total French keys: ${frKeys.size}`);
console.log(`  Total English keys: ${enKeys.size}`);

let missingInEn = [];
let missingInFr = [];

for (const k of frKeys) {
    if (!enKeys.has(k)) missingInEn.push(k);
}
for (const k of enKeys) {
    if (!frKeys.has(k)) missingInFr.push(k);
}

assert(missingInEn.length === 0, `All French keys present in English (missing: ${missingInEn.length})`);
if (missingInEn.length > 0) console.log('  Missing in EN:', missingInEn.slice(0, 10));

assert(missingInFr.length === 0, `All English keys present in French (missing: ${missingInFr.length})`);
if (missingInFr.length > 0) console.log('  Missing in FR:', missingInFr.slice(0, 10));

// ----------------------------------------------------------------------------
// TEST 2: Interpolation & Fallback
// ----------------------------------------------------------------------------
console.log('\n[TEST GROUP 2] i18n Translation & Interpolation');
window.i18nManager.setLocale('fr', false);
const frLevel = window.t('common.level', { level: 42 });
assert(frLevel === 'Niv. 42', `Param interpolation in FR: "${frLevel}"`);

window.i18nManager.setLocale('en', false);
const enLevel = window.t('common.level', { level: 42 });
assert(enLevel === 'Lvl. 42', `Param interpolation in EN: "${enLevel}"`);

// ----------------------------------------------------------------------------
// TEST 3: Missions Data & Reactive Getters
// ----------------------------------------------------------------------------
console.log('\n[TEST GROUP 3] Missions Data & Reactive Getters');
require('./js/storage.js');
require('./js/missions.js');

assert(Array.isArray(window.MISSIONS_DATA) && window.MISSIONS_DATA.length === 20, 'All 20 campaign missions loaded');

const m01 = window.MISSIONS_DATA[0];
const m20 = window.MISSIONS_DATA[19];

window.i18nManager.setLocale('fr', false);
const m01TitleFr = m01.title;
const m01TargetFr = m01.target;
const m20TitleFr = m20.title;

window.i18nManager.setLocale('en', false);
const m01TitleEn = m01.title;
const m01TargetEn = m01.target;
const m20TitleEn = m20.title;

assert(m01TitleFr !== m01TitleEn, `M01 Title reactive switch: FR="${m01TitleFr}" vs EN="${m01TitleEn}"`);
assert(m01TargetFr !== m01TargetEn, `M01 Target reactive switch: FR="${m01TargetFr}" vs EN="${m01TargetEn}"`);
assert(m20TitleFr !== m20TitleEn, `M20 Title reactive switch: FR="${m20TitleFr}" vs EN="${m20TitleEn}"`);

// ----------------------------------------------------------------------------
// TEST 4: Daily Challenge Determinism Across Locales
// ----------------------------------------------------------------------------
console.log('\n[TEST GROUP 4] Daily Challenge Determinism Across Locales');
window.i18nManager.setLocale('fr', false);
const dailyFr = window.getDailyMission();
const modLabelFr = dailyFr.modifier.label;

window.i18nManager.setLocale('en', false);
const dailyEn = window.getDailyMission();
const modLabelEn = dailyEn.modifier.label;

assert(dailyFr.date === dailyEn.date, `Daily date identical: ${dailyFr.date}`);
assert(dailyFr.modifier.id === dailyEn.modifier.id, `Daily modifier.id identical: ${dailyFr.modifier.id}`);
assert(dailyFr.stages.length === dailyEn.stages.length, `Daily stages count identical: ${dailyFr.stages.length}`);
for (let i = 0; i < dailyFr.stages.length; i++) {
    assert(dailyFr.stages[i].type === dailyEn.stages[i].type, `Stage ${i + 1} type matches: ${dailyFr.stages[i].type}`);
}
assert(modLabelFr !== modLabelEn, `Modifier label localized: FR="${modLabelFr}" vs EN="${modLabelEn}"`);

// ----------------------------------------------------------------------------
// TEST 5: Shop & Achievements Localized Getters
// ----------------------------------------------------------------------------
console.log('\n[TEST GROUP 5] Shop & Achievements Reactive Getters');
require('./js/shop.js');
require('./js/achievements.js');

const firstTool = window.shopManager.catalog[0];
const firstTheme = window.shopManager.themes[0];
const firstAch = window.achievementManager.achievements[0];

window.i18nManager.setLocale('fr', false);
const toolNameFr = firstTool.name;
const themeNameFr = firstTheme.name;
const achTitleFr = firstAch.title;

window.i18nManager.setLocale('en', false);
const toolNameEn = firstTool.name;
const themeNameEn = firstTheme.name;
const achTitleEn = firstAch.title;

assert(toolNameFr !== toolNameEn, `Shop tool name localized: FR="${toolNameFr}" vs EN="${toolNameEn}"`);
assert(themeNameFr !== themeNameEn, `Shop theme name localized: FR="${themeNameFr}" vs EN="${themeNameEn}"`);
assert(achTitleFr !== achTitleEn, `Achievement title localized: FR="${achTitleFr}" vs EN="${achTitleEn}"`);

// ----------------------------------------------------------------------------
// TEST 6: DOM data-i18n Keys Verification in index.html
// ----------------------------------------------------------------------------
console.log('\n[TEST GROUP 6] index.html data-i18n Tags Validation');
const htmlContent = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

const regex = /data-i18n(?:-(?:title|aria|html|placeholder))?="([^"]+)"/g;
let match;
let domKeys = new Set();
while ((match = regex.exec(htmlContent)) !== null) {
    domKeys.add(match[1]);
}

console.log(`  Found ${domKeys.size} distinct data-i18n attributes in index.html`);

let missingDomKeys = [];
for (const key of domKeys) {
    // Check if key resolves in fr and en
    window.i18nManager.setLocale('fr', false);
    const valFr = window.t(key);
    window.i18nManager.setLocale('en', false);
    const valEn = window.t(key);

    if (valFr === key || valEn === key) {
        missingDomKeys.push(key);
    }
}

assert(missingDomKeys.length === 0, `All data-i18n keys resolve in both languages (missing: ${missingDomKeys.length})`);
if (missingDomKeys.length > 0) {
    console.log('  Unresolved keys in index.html:', missingDomKeys);
}

// ----------------------------------------------------------------------------
// TEST 7: Script Tags Order in index.html
// ----------------------------------------------------------------------------
console.log('\n[TEST GROUP 7] Script Tag Ordering');
const i18nPos = htmlContent.indexOf('js/i18n/i18n.js');
const frPos = htmlContent.indexOf('js/i18n/fr.js');
const enPos = htmlContent.indexOf('js/i18n/en.js');
const storagePos = htmlContent.indexOf('js/storage.js');
const missionsPos = htmlContent.indexOf('js/missions.js');
const gamePos = htmlContent.indexOf('js/game.js');

assert(i18nPos !== -1 && frPos !== -1 && enPos !== -1, 'i18n, fr, en scripts found');
assert(i18nPos < frPos && frPos < enPos, 'i18n engine loads before fr & en catalogs');
assert(enPos < storagePos && storagePos < missionsPos && missionsPos < gamePos, 'Script hierarchy strictly ordered');

console.log('\n====================================================');
console.log(`TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log('====================================================\n');

if (passedTests === totalTests) {
    console.log('>>> ALL VERIFICATION TESTS PASSED SUCCESSFULLY! <<<');
} else {
    process.exit(1);
}
