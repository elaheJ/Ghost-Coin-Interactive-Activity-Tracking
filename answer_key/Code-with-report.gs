/**
 * Ghost Coin logger for Google Sheets.
 * Paste this file into Extensions > Apps Script in your Google Sheet.
 * Choose setup in the function menu and click Run, once.
 * Then deploy it as a web app. Execute as: Me. Who has access: Anyone.
 *
 * The script only adds rows. It has no way to send rows back to a visitor.
 */

const TAB = 'events';
const SHEET_ID_KEY = 'SHEET_ID'; // setup saves this Sheet's ID under this name.
const COLUMNS = [
  'received_at', 'session_id', 'class_code', 'seq', 'event_id', 'event_type',
  'level', 'round', 'turn', 'player', 'actor', 'card', 'outcome', 'winner',
  'heads_probability', 'elapsed_ms', 'client_at'
];
const NUMBER_COLUMNS = ['seq', 'level', 'round', 'turn', 'heads_probability', 'elapsed_ms'];
const EVENT_TYPES = ['session_start', 'card_played', 'round_resolved'];
// Anyone can reach the web app URL, so each text column accepts only these values.
const ALLOWED_WORDS = {
  player: ['A', 'B'],
  actor: ['human', 'computer'],
  card: ['leave', 'flip', 'sign', 'ghost'],
  outcome: ['H', 'T'],
  winner: ['A', 'B']
};
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;          // session_id, event_id, class_code
const TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/; // client_at
const MAX_EVENTS_PER_REQUEST = 50;
const RECENT_ROWS_TO_CHECK = 5000;

/**
 * Run this once from the script editor before you deploy.
 * A web app cannot use getActiveSpreadsheet(), so setup saves this Sheet's ID for it.
 * It also creates the events tab.
 */
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty(SHEET_ID_KEY, book.getId());
  getSheet_();
}

/** Receives events from the game page. */
function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const events = Array.isArray(body.events) ? body.events.slice(0, MAX_EVENTS_PER_REQUEST) : [];
    return reply_({ ok: true, saved: saveEvents_(events) });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  }
}

/** Open the web app URL in a browser to check that the script is live and can reach the Sheet. */
function doGet() {
  try {
    openBook_();
    return reply_({ ok: true, message: 'Ghost Coin logger is running. It can reach your Sheet. It accepts game events only.' });
  } catch (err) {
    return reply_({ ok: false, error: String(err) });
  }
}

/** Optional check. Choose testRow in the editor and click Run. One row appears. */
function testRow() {
  const id = 'TEST-' + new Date().getTime();
  saveEvents_([{ session_id: 'TEST', seq: 1, event_id: id, event_type: 'session_start', client_at: new Date().toISOString() }]);
}

function saveEvents_(events) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // Wait for other students' rows to finish.
  try {
    const sheet = getSheet_();
    const seen = recentEventIds_(sheet);
    const now = new Date().toISOString();
    const rows = [];
    events.forEach(function (event) {
      if (!event || EVENT_TYPES.indexOf(event.event_type) === -1) return;
      const id = code_(event.event_id);
      if (!id || !code_(event.session_id)) return; // Not a game event.
      if (seen[id]) return;                         // Skip repeats from retries.
      seen[id] = true;
      rows.push(COLUMNS.map(function (name) {
        if (name === 'received_at') return now;
        if (name === 'event_type') return event.event_type;
        if (name === 'client_at') return TIME_PATTERN.test(String(event.client_at)) ? String(event.client_at) : '';
        if (ALLOWED_WORDS[name]) return ALLOWED_WORDS[name].indexOf(event[name]) === -1 ? '' : event[name];
        return NUMBER_COLUMNS.indexOf(name) === -1 ? code_(event[name]) : number_(event[name]);
      }));
    });
    if (rows.length) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, COLUMNS.length).setValues(rows);
    }
    return rows.length;
  } finally {
    lock.releaseLock();
  }
}

/** Opens the Sheet by the ID that setup saved. */
function openBook_() {
  const id = PropertiesService.getScriptProperties().getProperty(SHEET_ID_KEY);
  if (!id) throw new Error('Setup has not run. In the script editor, choose setup in the function menu and click Run.');
  return SpreadsheetApp.openById(id);
}

function getSheet_() {
  const book = openBook_();
  let sheet = book.getSheetByName(TAB);
  if (!sheet) sheet = book.insertSheet(TAB);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function recentEventIds_(sheet) {
  const seen = {};
  const last = sheet.getLastRow();
  if (last < 2) return seen;
  const first = Math.max(2, last - RECENT_ROWS_TO_CHECK + 1);
  const column = COLUMNS.indexOf('event_id') + 1;
  sheet.getRange(first, column, last - first + 1, 1).getValues().forEach(function (row) {
    seen[String(row[0])] = true;
  });
  return seen;
}

/** Codes may hold letters, digits, hyphens, and underscores. Anything else is dropped. */
function code_(value) {
  const text = value === null || value === undefined ? '' : String(value);
  return CODE_PATTERN.test(text) ? text : '';
}

function number_(value) {
  if (value === '' || value === null || value === undefined) return '';
  const n = Number(value);
  return isFinite(n) ? n : '';
}

function reply_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

/* ---------- Optional: a report tab (Prompt 6) ---------- */

/** Adds the Ghost Coin menu when the Sheet opens. */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Ghost Coin').addItem('Update report', 'updateReport').addToUi();
}

/** Reads the events tab, rewrites the report tab, and adds one row to report_log. */
function updateReport() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const events = book.getSheetByName(TAB);
  const last = events ? events.getLastRow() : 0;
  const rows = last > 1 ? events.getRange(2, 1, last - 1, COLUMNS.length).getValues() : [];
  const stats = reportStats_(rows);
  const now = new Date().toISOString();

  const lines = [['Ghost Coin report', '', ''], ['Updated at', now, ''], ['', '', ''],
    ['Totals', '', ''], ['Rows', stats.rows, ''], ['Sessions', stats.sessions, ''],
    ['Rounds started', stats.roundsStarted, ''], ['Rounds resolved', stats.roundsResolved, ''],
    ['Rounds not resolved', stats.roundsStarted - stats.roundsResolved, ''], ['', '', ''],
    ['Class code', 'Sessions', '']];
  stats.classCodes.forEach(function (c) { lines.push([c.code, c.sessions, '']); });
  lines.push(['', '', ''], ['Level', 'Resolved rounds', 'Ended in Heads']);
  stats.levels.forEach(function (l) { lines.push([l.level, l.resolved, l.heads]); });
  lines.push(['', '', ''], ['Level 2 cards, turn 1 and turn 3', 'Resolved rounds', 'Ended in Heads']);
  stats.pairs.forEach(function (p) { lines.push([p.pair, p.rounds, p.heads]); });
  lines.push(['', '', ''], ['Level 2 discovery', '', ''],
    ['Sessions with a resolved Level 2 round', stats.level2Sessions, ''],
    ['Sessions that played ghost, ghost', stats.foundSessions, ''],
    ['Median rounds to the first ghost, ghost', stats.medianRoundsToFind, '']);

  const report = book.getSheetByName('report') || book.insertSheet('report');
  report.clearContents();
  report.getRange(1, 1, lines.length, 3).setValues(lines);

  const log = book.getSheetByName('report_log') || book.insertSheet('report_log');
  if (log.getLastRow() === 0) {
    log.getRange(1, 1, 1, 5).setValues([['updated_at', 'rows', 'sessions', 'rounds_started', 'rounds_resolved']]);
  }
  log.getRange(log.getLastRow() + 1, 1, 1, 5).setValues([[now, stats.rows, stats.sessions, stats.roundsStarted, stats.roundsResolved]]);
}

/** Counts the report numbers from the event rows. */
function reportStats_(rows) {
  const at = function (name) { return COLUMNS.indexOf(name); };
  const sessionCode = {};   // session_id -> class_code
  const sessionOrder = [];
  const rounds = {};        // "session|round" -> { session, round, level, cards, outcome }
  rows.forEach(function (row) {
    const session = String(row[at('session_id')]);
    if (!session) return;
    if (!(session in sessionCode)) { sessionCode[session] = String(row[at('class_code')]) || '(none)'; sessionOrder.push(session); }
    const type = row[at('event_type')];
    if (type !== 'card_played' && type !== 'round_resolved') return;
    const key = session + '|' + row[at('round')];
    const round = rounds[key] || (rounds[key] = { session: session, round: Number(row[at('round')]), level: Number(row[at('level')]), cards: {}, outcome: '' });
    if (type === 'card_played') round.cards[row[at('turn')]] = row[at('card')];
    if (type === 'round_resolved') round.outcome = row[at('outcome')];
  });
  const all = Object.keys(rounds).map(function (key) { return rounds[key]; });
  const resolved = all.filter(function (round) { return round.outcome; });

  const codeCount = {};
  sessionOrder.forEach(function (session) { codeCount[sessionCode[session]] = (codeCount[sessionCode[session]] || 0) + 1; });
  const levelCount = {};
  resolved.forEach(function (round) {
    const level = levelCount[round.level] || (levelCount[round.level] = { level: round.level, resolved: 0, heads: 0 });
    level.resolved += 1; if (round.outcome === 'H') level.heads += 1;
  });
  const pairCount = {};
  const level2 = resolved.filter(function (round) { return round.level === 2; });
  level2.forEach(function (round) {
    const name = (round.cards[1] || '') + ', ' + (round.cards[3] || '');
    const pair = pairCount[name] || (pairCount[name] = { pair: name, rounds: 0, heads: 0 });
    pair.rounds += 1; if (round.outcome === 'H') pair.heads += 1;
  });
  // For each session, count its resolved Level 2 rounds up to the first ghost, ghost round.
  let level2Sessions = 0;
  const tries = [];
  sessionOrder.forEach(function (session) {
    const mine = level2.filter(function (round) { return round.session === session; })
      .sort(function (a, b) { return a.round - b.round; });
    if (!mine.length) return;
    level2Sessions += 1;
    for (let i = 0; i < mine.length; i++) {
      if (mine[i].cards[1] === 'ghost' && mine[i].cards[3] === 'ghost') { tries.push(i + 1); break; }
    }
  });
  tries.sort(function (a, b) { return a - b; });
  const middle = Math.floor(tries.length / 2);
  const median = !tries.length ? '' : (tries.length % 2 ? tries[middle] : (tries[middle - 1] + tries[middle]) / 2);

  return {
    rows: rows.length, sessions: sessionOrder.length, roundsStarted: all.length, roundsResolved: resolved.length,
    classCodes: Object.keys(codeCount).map(function (code) { return { code: code, sessions: codeCount[code] }; })
      .sort(function (a, b) { return b.sessions - a.sessions; }),
    levels: Object.keys(levelCount).map(function (level) { return levelCount[level]; })
      .sort(function (a, b) { return a.level - b.level; }),
    pairs: Object.keys(pairCount).map(function (name) { return pairCount[name]; })
      .sort(function (a, b) { return b.rounds - a.rounds || (a.pair < b.pair ? -1 : 1); }),
    level2Sessions: level2Sessions, foundSessions: tries.length, medianRoundsToFind: median
  };
}
