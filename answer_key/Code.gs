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
