(() => {
'use strict';

const NK = 'notes.v1', SK = 'notes.settings.v1';
const DEF = {
  theme: 'system', accent: '#6366f1', font: 'system', fontSize: 16, lineHeight: 1.6,
  radius: 14, density: 'comfortable', layout: 'list', animations: true,
  lang: 'en', autosave: true, confirmDelete: true, sort: 'updated', wordCount: true, spellcheck: true
};
const APPEARANCE = ['theme', 'accent', 'font', 'fontSize', 'lineHeight', 'radius', 'density', 'layout', 'animations'];
const FONTS = {
  system: 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',
  serif: 'Georgia,"Times New Roman",serif',
  mono: 'ui-monospace,SFMono-Regular,Menlo,Consolas,monospace',
  rounded: 'ui-rounded,"SF Pro Rounded",Nunito,"Segoe UI",system-ui,sans-serif'
};
const ACCENTS = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#111827'];

const T = {
  en: {
    'nav.notes': 'Notes', 'nav.settings': 'Settings', 'nav.appearance': 'Appearance',
    search: 'Search notes…', new: 'New note', untitled: 'Untitled',
    empty: 'Pick a note or create a new one.', emptyList: 'No notes yet. Hit + to start.', noResults: 'Nothing found.',
    titlePh: 'Title', bodyPh: 'Start writing…', saved: 'Saved', unsaved: 'Unsaved changes', save: 'Save',
    words: 'words', chars: 'chars', pin: 'Pin', delete: 'Delete', back: 'Back',
    confirmDelete: 'Delete this note?', deleted: 'Note deleted',
    'settings.title': 'Settings', 'settings.sub': 'Control how Notes behaves.',
    's.general': 'General', 's.editor': 'Editor', 's.data': 'Your data',
    's.language': 'Language', 's.language.d': 'Interface language',
    's.autosave': 'Autosave', 's.autosave.d': 'Save while you type',
    's.confirm': 'Confirm before delete', 's.confirm.d': 'Ask before removing a note',
    's.sort': 'Sort notes by', 's.sort.d': 'Pinned notes always stay on top',
    'sort.updated': 'Last edited', 'sort.created': 'Created', 'sort.title': 'Title',
    's.words': 'Word count', 's.words.d': 'Show counter under the editor',
    's.spell': 'Spellcheck', 's.spell.d': 'Underline typos while writing',
    's.dataD': 'Notes live in this browser. Export a backup anytime.',
    export: 'Export backup', import: 'Import backup', clear: 'Delete all notes',
    'clear.confirm': "Delete ALL notes? This can't be undone.",
    imported: 'Imported {n} notes', exported: 'Backup downloaded', importFail: 'Invalid backup file', cleared: 'All notes deleted',
    'a.title': 'Appearance', 'a.sub': 'Make it yours. Changes apply instantly.', 'a.preview': 'Live preview',
    'preview.title': 'Your note, your style', 'preview.body': 'This is how text will look in the editor.', 'preview.btn': 'Button',
    'a.theme': 'Theme', 'theme.light': 'Light', 'theme.dark': 'Dark', 'theme.system': 'System',
    'a.accent': 'Accent color', 'a.accent.custom': 'Custom color',
    'a.font': 'Font', 'font.system': 'System', 'font.serif': 'Serif', 'font.mono': 'Mono', 'font.rounded': 'Rounded',
    'a.size': 'Text size', 'a.lh': 'Line spacing', 'a.radius': 'Corner roundness',
    'a.density': 'Density', 'density.comfortable': 'Comfortable', 'density.compact': 'Compact',
    'a.layout': 'Notes layout', 'layout.list': 'List', 'layout.grid': 'Grid',
    'a.anim': 'Animations', 'a.anim.d': 'Smooth transitions', 'a.reset': 'Reset appearance', 'reset.done': 'Appearance reset',
    'welcome.title': 'Welcome to Notes',
    'welcome.body': 'Fast. Private. Yours.\n\n• Pin, color-label and search notes\n• Settings → language, autosave, backups\n• Appearance → theme, accent, fonts, layout\n\nDelete this note and start writing.'
  },
  el: {
    'nav.notes': 'Σημειώσεις', 'nav.settings': 'Ρυθμίσεις', 'nav.appearance': 'Εμφάνιση',
    search: 'Αναζήτηση σημειώσεων…', new: 'Νέα σημείωση', untitled: 'Χωρίς τίτλο',
    empty: 'Διάλεξε μια σημείωση ή φτιάξε νέα.', emptyList: 'Καμία σημείωση ακόμα. Πάτα + για να ξεκινήσεις.', noResults: 'Δεν βρέθηκε τίποτα.',
    titlePh: 'Τίτλος', bodyPh: 'Ξεκίνα να γράφεις…', saved: 'Αποθηκεύτηκε', unsaved: 'Μη αποθηκευμένες αλλαγές', save: 'Αποθήκευση',
    words: 'λέξεις', chars: 'χαρ.', pin: 'Καρφίτσωμα', delete: 'Διαγραφή', back: 'Πίσω',
    confirmDelete: 'Να διαγραφεί η σημείωση;', deleted: 'Η σημείωση διαγράφηκε',
    'settings.title': 'Ρυθμίσεις', 'settings.sub': 'Ρύθμισε πώς λειτουργούν οι Σημειώσεις.',
    's.general': 'Γενικά', 's.editor': 'Επεξεργαστής', 's.data': 'Τα δεδομένα σου',
    's.language': 'Γλώσσα', 's.language.d': 'Γλώσσα διεπαφής',
    's.autosave': 'Αυτόματη αποθήκευση', 's.autosave.d': 'Αποθήκευση καθώς γράφεις',
    's.confirm': 'Επιβεβαίωση πριν τη διαγραφή', 's.confirm.d': 'Ερώτηση πριν σβηστεί μια σημείωση',
    's.sort': 'Ταξινόμηση κατά', 's.sort.d': 'Οι καρφιτσωμένες μένουν πάντα πάνω',
    'sort.updated': 'Τελευταία επεξεργασία', 'sort.created': 'Δημιουργία', 'sort.title': 'Τίτλο',
    's.words': 'Μέτρηση λέξεων', 's.words.d': 'Μετρητής κάτω από το κείμενο',
    's.spell': 'Ορθογραφικός έλεγχος', 's.spell.d': 'Υπογράμμιση λαθών καθώς γράφεις',
    's.dataD': 'Οι σημειώσεις μένουν σε αυτόν τον browser. Κάνε backup όποτε θες.',
    export: 'Εξαγωγή backup', import: 'Εισαγωγή backup', clear: 'Διαγραφή όλων',
    'clear.confirm': 'Διαγραφή ΟΛΩΝ των σημειώσεων; Δεν αναιρείται.',
    imported: 'Εισήχθησαν {n} σημειώσεις', exported: 'Το backup κατέβηκε', importFail: 'Μη έγκυρο αρχείο backup', cleared: 'Όλες οι σημειώσεις διαγράφηκαν',
    'a.title': 'Εμφάνιση', 'a.sub': 'Κάν’ το δικό σου. Οι αλλαγές εφαρμόζονται άμεσα.', 'a.preview': 'Ζωντανή προεπισκόπηση',
    'preview.title': 'Η σημείωσή σου, το στιλ σου', 'preview.body': 'Έτσι θα φαίνεται το κείμενο στον επεξεργαστή.', 'preview.btn': 'Κουμπί',
    'a.theme': 'Θέμα', 'theme.light': 'Φωτεινό', 'theme.dark': 'Σκούρο', 'theme.system': 'Σύστημα',
    'a.accent': 'Χρώμα έμφασης', 'a.accent.custom': 'Προσαρμοσμένο χρώμα',
    'a.font': 'Γραμματοσειρά', 'font.system': 'Σύστημα', 'font.serif': 'Serif', 'font.mono': 'Mono', 'font.rounded': 'Στρογγυλή',
    'a.size': 'Μέγεθος κειμένου', 'a.lh': 'Διάστιχο', 'a.radius': 'Στρογγυλεμένες γωνίες',
    'a.density': 'Πυκνότητα', 'density.comfortable': 'Άνετη', 'density.compact': 'Συμπαγής',
    'a.layout': 'Διάταξη σημειώσεων', 'layout.list': 'Λίστα', 'layout.grid': 'Πλέγμα',
    'a.anim': 'Κινούμενα εφέ', 'a.anim.d': 'Ομαλές μεταβάσεις', 'a.reset': 'Επαναφορά εμφάνισης', 'reset.done': 'Η εμφάνιση επαναφέρθηκε',
    'welcome.title': 'Καλώς ήρθες στις Σημειώσεις',
    'welcome.body': 'Γρήγορες. Ιδιωτικές. Δικές σου.\n\n• Καρφίτσωσε, χρωμάτισε και ψάξε σημειώσεις\n• Ρυθμίσεις → γλώσσα, αυτόματη αποθήκευση, backup\n• Εμφάνιση → θέμα, χρώμα, γραμματοσειρά, διάταξη\n\nΣβήσε αυτή τη σημείωση και ξεκίνα να γράφεις.'
  }
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const t = k => (T[S.lang] && T[S.lang][k]) || T.en[k] || k;
const read = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { toast('Storage full'); } };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let S = { ...DEF, ...read(SK, {}) };
let notes = read(NK, null);
let cur = null, q = '', saveT = null, dirty = false, toastT = null;

if (!Array.isArray(notes)) {
  notes = [{ id: uid(), title: t('welcome.title'), body: t('welcome.body'), color: 0, pinned: true, created: Date.now(), updated: Date.now() }];
  write(NK, notes);
}

const persist = () => write(NK, notes);
const get = () => notes.find(n => n.id === cur);

function contrast(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#fff';
  const n = parseInt(m[1], 16), [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? '#111' : '#fff';
}
const isDark = () => S.theme === 'dark' || (S.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);

function apply() {
  const r = document.documentElement, st = r.style, dark = isDark();
  r.dataset.theme = dark ? 'dark' : 'light';
  r.dataset.density = S.density; r.dataset.layout = S.layout; r.dataset.anim = S.animations ? 'on' : 'off';
  r.lang = S.lang;
  st.setProperty('--accent', S.accent); st.setProperty('--on-accent', contrast(S.accent));
  st.setProperty('--font', FONTS[S.font] || FONTS.system);
  st.setProperty('--fs', S.fontSize + 'px'); st.setProperty('--lh', S.lineHeight); st.setProperty('--radius', S.radius + 'px');
  const mc = $('meta[name=theme-color]'); if (mc) mc.content = dark ? '#0b0d10' : '#ffffff';
  $('#body').spellcheck = !!S.spellcheck;
  $('#saveBtn').hidden = !!S.autosave;
  $$('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  $$('[data-i18n-ph]').forEach(e => e.placeholder = t(e.dataset.i18nPh));
  $$('[data-i18n-title]').forEach(e => { e.title = t(e.dataset.i18nTitle); e.setAttribute('aria-label', t(e.dataset.i18nTitle)); });
}

function sync() {
  $$('[data-s]').forEach(el => {
    const v = S[el.dataset.s];
    if (el.matches('.seg')) $$('button', el).forEach(b => b.classList.toggle('on', b.dataset.v === String(v)));
    else if (el.matches('.swatches')) $$('button', el).forEach(b => b.classList.toggle('on', b.dataset.v.toLowerCase() === String(v).toLowerCase()));
    else if (el.type === 'checkbox') el.checked = !!v;
    else el.value = v;
  });
  $$('output[data-o]').forEach(o => { const k = o.dataset.o; o.textContent = k === 'lineHeight' ? Number(S[k]).toFixed(2) : S[k] + 'px'; });
}

function set(k, v) {
  S[k] = v; write(SK, S); apply(); sync();
  if (['sort', 'layout', 'lang'].includes(k)) { renderList(); paintEditor(); setStatus(!dirty); }
  if (k === 'autosave' && v && dirty) commit();
  if (k === 'wordCount') paintFoot();
}

function bind() {
  $('#swatches').innerHTML = ACCENTS.map(c => `<button type="button" data-v="${c}" style="--sw:${c}" aria-label="${c}"></button>`).join('');
  $$('[data-s]').forEach(el => {
    const k = el.dataset.s;
    if (el.matches('.seg,.swatches')) {
      el.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) set(k, b.dataset.v); });
    } else {
      el.addEventListener('input', () => set(k, el.type === 'checkbox' ? el.checked : el.type === 'range' ? parseFloat(el.value) : el.value));
    }
  });
}

/* ---------- notes ---------- */
function fmt(ts) {
  const d = new Date(ts), loc = S.lang === 'el' ? 'el-GR' : 'en-GB';
  return d.toDateString() === new Date().toDateString()
    ? d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString(loc, { day: 'numeric', month: 'short' });
}
function sorted() {
  const f = q.trim().toLowerCase();
  const key = S.sort === 'created' ? 'created' : 'updated';
  return notes.filter(n => !f || (n.title + ' ' + n.body).toLowerCase().includes(f))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) ||
      (S.sort === 'title' ? (a.title || '').localeCompare(b.title || '') : b[key] - a[key]));
}
const PIN = '<svg viewBox="0 0 24 24"><path d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3z"/></svg>';

function renderList() {
  const a = sorted(), el = $('#list');
  if (!a.length) { el.innerHTML = `<div class="none">${esc(q ? t('noResults') : t('emptyList'))}</div>`; return; }
  el.innerHTML = a.map(n => `<button class="card${n.id === cur ? ' on' : ''}" data-id="${esc(n.id)}" data-c="${n.color || 0}">
    <span class="ct">${n.pinned ? `<span class="pn">${PIN}</span>` : ''}${esc(n.title || t('untitled'))}</span>
    <span class="cs">${esc((n.body || '').replace(/\s+/g, ' ').slice(0, 140)) || '&nbsp;'}</span>
    <span class="cd">${fmt(n.updated)}</span></button>`).join('');
}

function paintFoot() {
  const n = get(), f = $('#foot');
  if (!n || !S.wordCount) { f.hidden = true; return; }
  f.hidden = false;
  const w = n.body.trim() ? n.body.trim().split(/\s+/).length : 0;
  f.textContent = `${w} ${t('words')} · ${n.body.length} ${t('chars')}`;
}
function paintEditor() {
  const n = get(); if (!n) return;
  $('#pinBtn').classList.toggle('on', !!n.pinned);
  $('#dots').innerHTML = [0, 1, 2, 3, 4, 5].map(c => `<button class="dot${(n.color || 0) === c ? ' on' : ''}" data-c="${c}" aria-label="Color ${c}"></button>`).join('');
  paintFoot();
}
function setStatus(saved) {
  const s = $('#status'); s.dataset.state = saved ? 'saved' : 'unsaved'; s.textContent = t(saved ? 'saved' : 'unsaved');
}

function open(id) {
  const n = notes.find(x => x.id === id); if (!n) return;
  cur = id; dirty = false;
  $('#edEmpty').hidden = true; $('#ed').hidden = false;
  $('#title').value = n.title; $('#body').value = n.body;
  paintEditor(); setStatus(true); renderList();
  $('#app').dataset.pane = 'editor';
}
function closeEditor() {
  cur = null; $('#ed').hidden = true; $('#edEmpty').hidden = false; $('#app').dataset.pane = 'list'; renderList();
}
function create() {
  if (dirty) commit();
  const n = { id: uid(), title: '', body: '', color: 0, pinned: false, created: Date.now(), updated: Date.now() };
  notes.unshift(n); persist(); q = ''; $('#search').value = ''; open(n.id); view('notes'); $('#title').focus();
}
function edit() {
  const n = get(); if (!n) return;
  n.title = $('#title').value; n.body = $('#body').value; n.updated = Date.now();
  dirty = true; setStatus(false); paintFoot();
  clearTimeout(saveT); if (S.autosave) saveT = setTimeout(commit, 350);
}
function commit() { clearTimeout(saveT); persist(); dirty = false; setStatus(true); renderList(); }
function remove() {
  const n = get(); if (!n) return;
  if (S.confirmDelete && !confirm(t('confirmDelete'))) return;
  notes = notes.filter(x => x !== n); dirty = false; persist(); closeEditor(); toast(t('deleted'));
}

/* ---------- views ---------- */
function view(v) {
  if (!['notes', 'settings', 'appearance'].includes(v)) v = 'notes';
  $('#app').dataset.view = v;
  $$('.nav-btn').forEach(b => b.classList.toggle('on', b.dataset.nav === v));
  if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
}
function toast(m) {
  const e = $('#toast'); e.textContent = m; e.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('show'), 2200);
}

/* ---------- data tools ---------- */
function exportData() {
  const blob = new Blob([JSON.stringify({ app: 'notes', version: 1, exported: new Date().toISOString(), settings: S, notes }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); const url = URL.createObjectURL(blob);
  a.href = url; a.download = 'notes-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast(t('exported'));
}
function importData(file) {
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result);
      const list = Array.isArray(d) ? d : d.notes;
      if (!Array.isArray(list)) throw 0;
      let c = 0;
      list.forEach(x => {
        if (!x || typeof x !== 'object') return;
        const n = {
          id: typeof x.id === 'string' && x.id ? x.id : uid(), title: String(x.title || ''), body: String(x.body || ''),
          color: Math.min(5, Math.max(0, +x.color || 0)), pinned: !!x.pinned,
          created: +x.created || Date.now(), updated: +x.updated || Date.now()
        };
        const i = notes.findIndex(y => y.id === n.id);
        if (i >= 0) notes[i] = n; else notes.push(n);
        c++;
      });
      if (d && d.settings && typeof d.settings === 'object') {
        Object.keys(DEF).forEach(k => { if (k in d.settings && typeof d.settings[k] === typeof DEF[k]) S[k] = d.settings[k]; });
        write(SK, S); apply(); sync();
      }
      persist(); renderList(); if (cur) { const n = get(); n ? open(cur) : closeEditor(); }
      toast(t('imported').replace('{n}', c));
    } catch { toast(t('importFail')); }
  };
  rd.readAsText(file);
}

/* ---------- events ---------- */
function init() {
  apply(); bind(); sync(); renderList();

  $$('.nav-btn').forEach(b => b.addEventListener('click', () => view(b.dataset.nav)));
  $('#newBtn').addEventListener('click', create);
  $('#search').addEventListener('input', e => { q = e.target.value; renderList(); });
  $('#list').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) { if (dirty) commit(); open(c.dataset.id); } });
  $('#title').addEventListener('input', edit);
  $('#body').addEventListener('input', edit);
  $('#saveBtn').addEventListener('click', () => { commit(); toast(t('saved')); });
  $('#backBtn').addEventListener('click', () => { if (dirty) commit(); closeEditor(); });
  $('#pinBtn').addEventListener('click', () => { const n = get(); if (!n) return; n.pinned = !n.pinned; commit(); paintEditor(); });
  $('#delBtn').addEventListener('click', remove);
  $('#dots').addEventListener('click', e => {
    const b = e.target.closest('.dot'); const n = get(); if (!b || !n) return;
    n.color = +b.dataset.c; commit(); paintEditor();
  });
  $('#exportBtn').addEventListener('click', exportData);
  $('#importBtn').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) importData(f); e.target.value = ''; });
  $('#clearBtn').addEventListener('click', () => {
    if (!confirm(t('clear.confirm'))) return;
    notes = []; dirty = false; persist(); closeEditor(); toast(t('cleared'));
  });
  $('#resetBtn').addEventListener('click', () => {
    APPEARANCE.forEach(k => S[k] = DEF[k]); write(SK, S); apply(); sync(); toast(t('reset.done'));
  });

  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (S.theme === 'system') apply(); });
  window.addEventListener('hashchange', () => view(location.hash.slice(1)));
  window.addEventListener('beforeunload', e => { if (dirty) { if (S.autosave) commit(); else { e.preventDefault(); e.returnValue = ''; } } });
  document.addEventListener('keydown', e => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'k') { e.preventDefault(); view('notes'); $('#app').dataset.pane = 'list'; $('#search').focus(); }
    else if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); if (cur) { commit(); toast(t('saved')); } }
    else if (e.altKey && e.key.toLowerCase() === 'n') { e.preventDefault(); create(); }
  });

  view(location.hash.slice(1));
  const first = sorted()[0];
  if (first && innerWidth > 820) open(first.id);
}
init();
})();
