/* EyeKit QA — headless jsdom, no external resources.
   Ground truth (hand-verified 4 Dec 2026, node):
   - Timer: 20:00 focus (1200s) -> 0:20 break (20s); completing a break
     increments breaks-today, ticks today-checklist item 1, counts to streak.
   - Strain bands: 0-3 Feeling fine, 4-7 A bit tired, 8-11 Strained,
     12-15 Get checked soon.
   - Vision lines: 5 sizes 28/22/18/14/11 px; band matches tapped line
     (line 3 -> About average; line 1 -> See an optometrist soon).
   - Today checklist: 8 items, ring 0-100%; setup: 6 checks, score text.
   - Diary: 7-day strip; saving today's score replaces same-date entry.
   - index.html (local copy) holds exactly 2 data:image/webp;base64 URIs;
     index-publish.html holds 0 and references eyekit-hero.webp +
     eyekit-flatlay.webp by filename.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const pubHtml = fs.readFileSync(__dirname + '/index-publish.html', 'utf8');
const localHtml = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/getContext|canvas/i.test(msg)) return; // jsdom canvas limitation, app guards ctx===null
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + e));

const dom = new JSDOM(pubHtml, {
  url: 'https://example.com/',
  runScripts: 'dangerously',
  virtualConsole: vc,
  beforeParse(window) {
    window.confirm = () => true;
    window.prompt = () => null;
    if (window.Element && window.Element.prototype) {
      window.Element.prototype.scrollIntoView = function () {};
    }
    window.navigator.clipboard = { writeText: () => Promise.resolve() };
  }
});
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
function t(name, cond, extra) {
  if (cond) { pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra ? ' — ' + extra : '')); }
}
function q(s) { return document.querySelector(s); }
function qa(s) { return Array.from(document.querySelectorAll(s)); }
function click(el) { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); }

// --- static structure ---
t('title is EyeKit', document.title.indexOf('EyeKit') === 0);
t('intro overlay present', !!q('#intro'));
t('intro has logo + skip', !!q('#intro .logo') && !!q('#introSkip'));
t('hero photo ref is eyekit-hero.webp', (q('.hero img') || {}).getAttribute && q('.hero img').getAttribute('src') === 'eyekit-hero.webp');
t('flat-lay photo ref is eyekit-flatlay.webp', (q('.shelf img') || {}).getAttribute && q('.shelf img').getAttribute('src') === 'eyekit-flatlay.webp');
t('local index.html has exactly 2 base64 photos', (localHtml.match(/data:image\/webp;base64/g) || []).length === 2);
t('publish html has 0 base64 photos', (pubHtml.match(/data:image\/webp;base64/g) || []).length === 0);
t('publish html refs hero webp once', (pubHtml.match(/eyekit-hero\.webp/g) || []).length === 1);
t('publish html refs flatlay webp once', (pubHtml.match(/eyekit-flatlay\.webp/g) || []).length === 1);
t('no pictographic emoji in body text', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(document.body.textContent));
t('no "undefined" in body text', document.body.textContent.indexOf('undefined') === -1);
t('no NaN in body text', document.body.textContent.indexOf('NaN') === -1);

// --- timer ---
t('timer starts at 20:00', q('#timerTime').textContent === '20:00');
t('timer phase starts idle', q('#timerPhase').textContent === 'Ready when you are');
t('timer start button label', q('#timerStart').textContent === 'Start 20 minutes');
t('breaks today starts 0', q('#statBreaks').textContent === '0');
t('streak starts 0', q('#statStreak').textContent === '0');
click(q('#timerStart'));
t('timer running after start', window.__eyekit.state().timer.running === true);
t('timer phase focus after start', window.__eyekit.state().timer.phase === 'focus');
// fast-forward the 20-minute focus
for (let i = 0; i < 1200; i++) window.__eyekit.tick();
t('after 1200 ticks phase is break', window.__eyekit.state().timer.phase === 'break');
t('break shows 0:20', q('#timerTime').textContent === '00:20');
t('break phase label', q('#timerPhase').textContent.indexOf('Look away') === 0);
// fast-forward the 20-second break
for (let i = 0; i < 20; i++) window.__eyekit.tick();
t('after break timer back to focus/idle', window.__eyekit.state().timer.phase === 'focus' && window.__eyekit.state().timer.running === false);
t('breaks today is 1 after one cycle', window.__eyekit.breaksToday() === 1);
t('stat breaks shows 1', q('#statBreaks').textContent === '1');
t('streak is 1 after one cycle', window.__eyekit.streak() === 1);
t('today checklist item 1 auto-ticked', window.__eyekit.state().today[0] === true);
t('today label shows 1 of 8', q('#todayLabel').textContent === '1 of 8 done today');
click(q('#timerReset'));
t('reset returns timer to 20:00 idle', q('#timerTime').textContent === '20:00' && window.__eyekit.state().timer.phase === 'idle');

// --- symptom check ---
t('5 symptom rows render', qa('#sympCard .symp-row').length === 5);
t('save-strain disabled until all answered', q('#saveStrain').disabled === true);
t('strain score starts blank', q('#strainScore').textContent === '– / 15');
// set all five to Mild (1) -> score 5 -> A bit tired (re-query each time:
// renderSymp rebuilds the buttons on every click)
for (let i = 0; i < 5; i++) click(q('#sympCard [data-symp="' + i + '"][data-val="1"]'));
t('all-mild score is 5 / 15', q('#strainScore').textContent === '5 / 15');
t('score 5 band is A bit tired', q('#strainBand').textContent === 'A bit tired');
t('save-strain enabled when all answered', q('#saveStrain').disabled === false);
// set all five to Strong (3) -> score 15 -> Get checked soon
for (let i = 0; i < 5; i++) click(q('#sympCard [data-symp="' + i + '"][data-val="3"]'));
t('all-strong score is 15 / 15', q('#strainScore').textContent === '15 / 15');
t('score 15 band is Get checked soon', q('#strainBand').textContent === 'Get checked soon');
t('strain bar full at 15', q('#strainBar').style.width === '100%');
// set all five to None (0) -> score 0 -> Feeling fine
for (let i = 0; i < 5; i++) click(q('#sympCard [data-symp="' + i + '"][data-val="0"]'));
t('all-none score is 0 / 15', q('#strainScore').textContent === '0 / 15');
t('score 0 band is Feeling fine', q('#strainBand').textContent === 'Feeling fine');
// boundary: 4x Mild + 1x None = 4 -> A bit tired
for (let i = 0; i < 4; i++) click(q('#sympCard [data-symp="' + i + '"][data-val="1"]'));
t('score 4 band is A bit tired', q('#strainScore').textContent === '4 / 15' && q('#strainBand').textContent === 'A bit tired');

// --- vision check ---
t('5 vision lines render', qa('#visionCard .vline').length === 5);
t('vision lines decrease in size', (function () {
  const sizes = qa('#visionCard .vline span').map(s => parseInt(s.style.fontSize, 10));
  return sizes.join(',') === '28,22,18,14,11';
})());
click(qa('#visionCard .vline')[2]);
t('line 3 band is About average', q('#visionBand').textContent === 'About average');
click(qa('#visionCard .vline')[0]);
t('line 1 band is See an optometrist soon', q('#visionBand').textContent === 'See an optometrist soon');
click(qa('#visionCard .vline')[4]);
t('line 5 band is Sharp near vision', q('#visionBand').textContent === 'Sharp near vision');

// --- today checklist ---
t('today checklist has 8 items', qa('#todayList li').length === 8);
t('today ring starts at 13% (1 of 8)', q('#todayPct').textContent === '13%');
click(qa('#todayList li')[1].querySelector('input'));
t('ticking item 2 makes 2 of 8', q('#todayLabel').textContent === '2 of 8 done today');
t('today ring at 25%', q('#todayPct').textContent === '25%');

// --- diary ---
t('diary strip has 7 days', qa('#diaryStrip .diary-day').length === 7);
t('diary has 2 seeded sample days', window.__eyekit.state().diary.filter(d => d.sample).length === 2);
click(q('#saveStrain'));
t('saving strain adds today to diary', window.__eyekit.state().diary.some(d => !d.sample));
click(q('#diaryClear'));
t('clear samples removes sample days', window.__eyekit.state().diary.filter(d => d.sample).length === 0);
t('real diary entry survives sample clear', window.__eyekit.state().diary.length === 1);

// --- setup ---
t('setup list has 6 items', qa('#setupList li').length === 6);
t('setup score starts 0 of 6', q('#setupScore').textContent === '0 of 6 checks passed.');
for (let i = 0; i < 6; i++) click(q('#setupList [data-setup="' + i + '"] input'));
t('all setup checked -> 6 of 6', q('#setupScore').textContent === '6 of 6 checks passed.');
t('setup message celebrates completion', q('#setupMsg').textContent.indexOf('Setup sorted') === 0);

// --- care + guides ---
t('care grid has 4 cards', qa('#careGrid .care-card').length === 4);
t('red-flag card present', !!q('#careGrid .flag'));
t('red-flag card mentions flashes', q('#careGrid .flag').textContent.indexOf('flashes') !== -1);
t('guides grid has 6 guides', qa('#guidesGrid .guide').length === 6);
t('blue-light guide is honest', q('#guidesGrid').textContent.indexOf('no good evidence') !== -1);

// --- footer actions (no throw) ---
let threw = false;
try {
  click(q('#copyBtn'));
  click(q('#coachBtn'));
  t('coach opens', q('#coach').classList.contains('show'));
  click(q('#coachNext'));
  t('coach advances to step 2', q('#coachKicker').textContent === 'Step 2 of 3');
  click(q('#coachSkip'));
  t('coach closes', !q('#coach').classList.contains('show'));
  click(q('#sampleBtn'));
} catch (e) { threw = true; console.log('footer actions threw: ' + e.message); }
t('footer actions do not throw', !threw);

// --- erase-all resets state ---
click(q('#eraseBtn'));
t('erase-all resets breaks to 0', window.__eyekit.breaksToday() === 0);
t('erase-all resets today checklist', q('#todayLabel').textContent === '0 of 8 done today');
t('erase-all resets strain', q('#strainScore').textContent === '– / 15');

// --- jsdom errors ---
t('zero uncaught JS errors', errors.length === 0, errors.join(' | '));

console.log('\nEyeKit QA: ' + pass + ' passed, ' + fail + ' failed');
dom.window.close();
process.exit(fail === 0 && errors.length === 0 ? 0 : 1);
