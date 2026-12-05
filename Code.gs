/**
 * Revival Harvest Ministry - Google Sheets database
 * 1. नयाँ Google Sheet > Extensions > Apps Script, यो कोड paste गर्नुहोस्
 * 2. Project Settings > Script properties: ADMIN_PASSWORD = (कम्तीमा १० अक्षरको पासवर्ड)
 * 3. Deploy > New deployment > Web app | Execute as: Me | Who has access: Anyone
 * 4. आएको /exec URL लाई index.html को  var API_URL = "";  मा राख्नुहोस्
 */
var KINDS = ['branches','finance','members','committee','attendance','certificates','messages','live','articles','notices','events'];
var PUBLIC = ['branches','live','articles','notices','events'];

function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents);
    if (q.action === 'public') {
      var d = {}; PUBLIC.forEach(function (k) { d[k] = read(k).map(clean); });
      return out({ ok: true, data: d });
    }
    if (q.action === 'login') return out(login(q));
    if (q.action === 'message') return out(locked(function () { return message(q.record || {}); }));
    var s = session(q.token);
    if (!s) return out({ ok: false, expired: true, error: 'फेरि लगइन गर्नुहोस्' });
    if (q.action === 'all') {
      var a = {}; KINDS.forEach(function (k) { a[k] = read(k).filter(function (r) { return can(s, k, r); }).map(clean); });
      return out({ ok: true, data: a });
    }
    if (KINDS.indexOf(q.kind) < 0) throw new Error('अमान्य अनुरोध');
    if (q.action === 'save') return out(locked(function () { return save(s, q.kind, q.record || {}); }));
    if (q.action === 'delete') return out(locked(function () { return remove(s, q.kind, q.id); }));
    throw new Error('अमान्य अनुरोध');
  } catch (err) { return out({ ok: false, error: String(err.message || err) }); }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function locked(fn) { var l = LockService.getScriptLock(); l.waitLock(20000); try { return fn(); } finally { l.releaseLock(); } }
function sheet(k) { var ss = SpreadsheetApp.getActiveSpreadsheet(); var s = ss.getSheetByName(k); if (!s) { s = ss.insertSheet(k); s.appendRow(['id','json']); } return s; }
function read(k) { return sheet(k).getDataRange().getValues().slice(1).filter(function (r) { return r[1]; }).map(function (r) { return JSON.parse(r[1]); }); }
function rowOf(k, id) { var v = sheet(k).getDataRange().getValues(); for (var i = 1; i < v.length; i++) if (String(v[i][0]) === String(id)) return i + 1; return 0; }
function clean(r) { var c = {}; for (var x in r) if (x !== 'hash' && x !== 'salt' && x !== 'password') c[x] = r[x]; return c; }
function can(s, k, r) { return s.role === 'admin' || (k === 'branches' ? r.id : r.branch) === s.branch; }
function hash(p, salt) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + p, Utilities.Charset.UTF_8)); }
function login(q) {
  var c = CacheService.getScriptCache(), key = 'fail_' + String(q.account).slice(0, 40), n = Number(c.get(key) || 0);
  if (n >= 5) return { ok: false, error: 'धेरै पटक गलत भयो। १५ मिनेटपछि प्रयास गर्नुहोस्' };
  var s = null, p = String(q.password || '');
  if (q.account === 'admin') {
    var real = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
    if (real && p === real) s = { role: 'admin', branch: '' };
  } else {
    var b = read('branches').filter(function (x) { return x.id === q.account; })[0];
    if (b && b.hash && hash(p, b.salt) === b.hash) s = { role: 'branch', branch: b.id, v: b.salt };
  }
  if (!s) { c.put(key, String(n + 1), 900); return { ok: false, error: 'पासवर्ड मिलेन' }; }
  c.remove(key);
  var t = Utilities.getUuid(); c.put('s_' + t, JSON.stringify(s), 21600);
  return { ok: true, token: t, role: s.role, branch: s.branch };
}
function session(t) {
  var v = t && CacheService.getScriptCache().get('s_' + t); if (!v) return null;
  var s = JSON.parse(v);
  if (s.role === 'branch' && !read('branches').some(function (b) { return b.id === s.branch && b.salt === s.v; })) return null;
  return s;
}
function write(k, r) {
  var text = JSON.stringify(r); if (text.length > 45000) throw new Error('विवरण धेरै लामो भयो');
  var n = rowOf(k, r.id), s = sheet(k);
  if (n) s.getRange(n, 1, 1, 2).setValues([[r.id, text]]); else s.appendRow([r.id, text]);
}
function save(s, k, input) {
  var old = input.id ? read(k).filter(function (x) { return x.id === input.id; })[0] : null;
  if (input.id && !old) throw new Error('विवरण भेटिएन');
  if (old && !can(s, k, old)) throw new Error('अनुमति छैन');
  if (k === 'branches' && !old && s.role !== 'admin') throw new Error('अनुमति छैन');
  var r = clean(input);
  r.id = old ? old.id : 'r' + Utilities.getUuid().replace(/-/g, '');
  if (k === 'branches') {
    if (old) { r.hash = old.hash; r.salt = old.salt; }
    if (input.password) {
      if (String(input.password).length < 8) throw new Error('पासवर्ड कम्तीमा ८ अक्षरको हुनुपर्छ');
      r.salt = Utilities.getUuid(); r.hash = hash(String(input.password), r.salt);
    }
  } else if (s.role !== 'admin') r.branch = s.branch;
  if (k === 'live' && !/^https:\/\//i.test(r.url || '')) throw new Error('लिङ्क https:// बाट सुरु हुनुपर्छ');
  write(k, r); return { ok: true };
}
function remove(s, k, id) {
  var r = read(k).filter(function (x) { return x.id === id; })[0];
  if (!r || !can(s, k, r) || (k === 'branches' && s.role !== 'admin')) throw new Error('अनुमति छैन');
  sheet(k).deleteRow(rowOf(k, id)); return { ok: true };
}
function message(m) {
  var c = CacheService.getScriptCache(), n = Number(c.get('msg') || 0);
  if (n >= 60) throw new Error('अहिले धेरै सन्देश आए, पछि प्रयास गर्नुहोस्');
  if (!m.title || !m.body) throw new Error('नाम र सन्देश लेख्नुहोस्');
  var cut = function (v, len) { return String(v || '').slice(0, len); };
  var b = read('branches').some(function (x) { return x.id === m.branch; }) ? m.branch : '';
  write('messages', { id: 'm' + Utilities.getUuid().replace(/-/g, ''), branch: b, title: cut(m.title, 100), phone: cut(m.phone, 20), type: cut(m.type, 30), body: cut(m.body, 3000), date: Utilities.formatDate(new Date(), 'Asia/Kathmandu', 'yyyy-MM-dd') });
  c.put('msg', String(n + 1), 3600); return { ok: true };
}
