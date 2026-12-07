(() => {
'use strict';

const NK = 'notes.v1', SK = 'notes.settings.v1';
const DEF = {
  theme: 'system', accent: '#f5b301', font: 'system', fontSize: 16, lineHeight: 1.6,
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
const ACCENTS = ['#f5b301', '#f97316', '#ef4444', '#ec4899', '#8b5cf6', '#10b981', '#0ea5e9', '#3a3a3c'];
const OLD_ACCENTS = ['#6366f1', '#111827'];   // retired defaults (indigo / navy)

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
    'auth.login': 'Log in', 'auth.signup': 'Sign up', 'auth.name': 'Name', 'auth.email': 'Email', 'auth.password': 'Password (min 8 characters)',
    'auth.submitLogin': 'Log in', 'auth.submitSignup': 'Create account', 'auth.guest': 'Continue without account',
    'err.invalid_email': 'Enter a valid email.', 'err.weak_password': 'Password must be 8–200 characters.', 'err.email_taken': 'That email is already registered.',
    'err.bad_credentials': 'Wrong email or password.', 'err.rate_limited': 'Too many attempts. Try again later.', 'err.network': 'No connection. Try again.', 'err.generic': 'Something went wrong. Try again.',
    's.account': 'Account', 'acct.signedInAs': 'Signed in as {email}', 'acct.guestD': 'You are using Notes as a guest. Sign in to sync across all your devices.',
    'acct.signin': 'Sign in / Sign up', 'acct.logout': 'Log out', 'acct.delete': 'Delete account',
    'acct.delete.confirm': 'Permanently delete your account and ALL your notes?', 'acct.delete.pw': 'Enter your password to confirm:',
    offline: 'Offline. Will sync when you are back.', welcomeBack: 'Welcome, {name}',
    'fmt.format': 'Format', 'fmt.bold': 'Bold', 'fmt.italic': 'Italic', 'fmt.underline': 'Underline', 'fmt.strike': 'Strikethrough',
    'fmt.bullets': 'Bulleted list', 'fmt.numbers': 'Numbered list', 'fmt.check': 'Checklist',
    'fmt.title': 'Title', 'fmt.heading': 'Heading', 'fmt.sub': 'Subheading', 'fmt.body': 'Body', 'fmt.mono': 'Monospaced',
    'welcome.title': 'Welcome to Notes',
    'welcome.body': 'Fast. Private. Yours.\n\n• Format text, make checklists, pin and search notes\n• Settings → language, autosave, backups\n• Appearance → theme, accent, fonts, layout\n\nDelete this note and start writing.'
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
    'auth.login': 'Σύνδεση', 'auth.signup': 'Εγγραφή', 'auth.name': 'Όνομα', 'auth.email': 'Email', 'auth.password': 'Κωδικός (τουλάχιστον 8 χαρακτήρες)',
    'auth.submitLogin': 'Σύνδεση', 'auth.submitSignup': 'Δημιουργία λογαριασμού', 'auth.guest': 'Συνέχεια χωρίς λογαριασμό',
    'err.invalid_email': 'Βάλε έγκυρο email.', 'err.weak_password': 'Ο κωδικός πρέπει να έχει 8–200 χαρακτήρες.', 'err.email_taken': 'Αυτό το email είναι ήδη εγγεγραμμένο.',
    'err.bad_credentials': 'Λάθος email ή κωδικός.', 'err.rate_limited': 'Πολλές προσπάθειες. Δοκίμασε αργότερα.', 'err.network': 'Δεν υπάρχει σύνδεση. Δοκίμασε ξανά.', 'err.generic': 'Κάτι πήγε στραβά. Δοκίμασε ξανά.',
    's.account': 'Λογαριασμός', 'acct.signedInAs': 'Συνδεδεμένος ως {email}', 'acct.guestD': 'Χρησιμοποιείς τις Σημειώσεις ως επισκέπτης. Συνδέσου για συγχρονισμό σε όλες τις συσκευές σου.',
    'acct.signin': 'Σύνδεση / Εγγραφή', 'acct.logout': 'Αποσύνδεση', 'acct.delete': 'Διαγραφή λογαριασμού',
    'acct.delete.confirm': 'Οριστική διαγραφή του λογαριασμού και ΟΛΩΝ των σημειώσεων;', 'acct.delete.pw': 'Γράψε τον κωδικό σου για επιβεβαίωση:',
    offline: 'Εκτός σύνδεσης. Θα συγχρονιστεί όταν επανέλθεις.', welcomeBack: 'Καλώς ήρθες, {name}',
    'fmt.format': 'Μορφοποίηση', 'fmt.bold': 'Έντονα', 'fmt.italic': 'Πλάγια', 'fmt.underline': 'Υπογράμμιση', 'fmt.strike': 'Διαγράμμιση',
    'fmt.bullets': 'Λίστα με κουκκίδες', 'fmt.numbers': 'Αριθμημένη λίστα', 'fmt.check': 'Λίστα ελέγχου',
    'fmt.title': 'Τίτλος', 'fmt.heading': 'Επικεφαλίδα', 'fmt.sub': 'Υποεπικεφαλίδα', 'fmt.body': 'Κείμενο', 'fmt.mono': 'Μονόσπαστη',
    'welcome.title': 'Καλώς ήρθες στις Σημειώσεις',
    'welcome.body': 'Γρήγορες. Ιδιωτικές. Δικές σου.\n\n• Μορφοποίησε κείμενο, φτιάξε checklists, καρφίτσωσε και ψάξε σημειώσεις\n• Ρυθμίσεις → γλώσσα, αυτόματη αποθήκευση, backup\n• Εμφάνιση → θέμα, χρώμα, γραμματοσειρά, διάταξη\n\nΣβήσε αυτή τη σημείωση και ξεκίνα να γράφεις.'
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
if (OLD_ACCENTS.includes(S.accent)) { S.accent = DEF.accent; write(SK, S); }
let notes = read(NK, null);
let cur = null, q = '', saveT = null, dirty = false, toastT = null, user = null, setT = null, syncing = false;
const LS_DEL = 'notes.deleted.v1', LS_GUEST = 'notes.guest';

if (!Array.isArray(notes)) {
  notes = [{ id: 'welcome', title: t('welcome.title'), body: t('welcome.body'), color: 0, pinned: true, created: Date.now(), updated: Date.now() }];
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
  const mc = $('meta[name=theme-color]'); if (mc) mc.content = dark ? '#0a0a0a' : '#ffffff';
  ed.spellcheck = !!S.spellcheck; ed.dataset.ph = t('bodyPh');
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
  S[k] = v; write(SK, S); apply(); sync(); pushSettings();
  if (['sort', 'layout', 'lang'].includes(k)) { renderList(); paintEditor(); setStatus(!dirty); }
  if (k === 'lang') { paintAccount(); setAuthMode(authMode); }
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

/* ---------- rich text ---------- */
const ed = $('#body');
const MARK = '<!--h-->';   // body starting with this marker is HTML; anything else is legacy plain text
const ALLOWED = new Set(['P', 'DIV', 'BR', 'B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'H1', 'H2', 'H3', 'UL', 'OL', 'LI', 'PRE', 'CODE']);
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'MATH', 'TITLE', 'HEAD', 'LINK', 'META']);
const textCache = new Map();

// Whitelist sanitizer: unknown tags are unwrapped, all attributes dropped except checklist state.
function cleanHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');   // inert: nothing runs
  const out = document.createElement('div');
  (function walk(src, dst) {
    for (const n of src.childNodes) {
      if (n.nodeType === 3) {
        if (/^\s*$/.test(n.nodeValue) && n.nodeValue.includes('\n')) continue;
        dst.appendChild(document.createTextNode(n.nodeValue));
      } else if (n.nodeType === 1) {
        const tag = n.tagName;
        if (DROP.has(tag.toUpperCase())) continue;
        if (ALLOWED.has(tag)) {
          const el = document.createElement(tag.toLowerCase());
          if (tag === 'UL' && n.getAttribute('data-check') === '1') el.setAttribute('data-check', '1');
          if (tag === 'LI' && n.parentNode && n.parentNode.tagName === 'UL' && n.parentNode.getAttribute('data-check') === '1')
            el.setAttribute('data-done', n.getAttribute('data-done') === '1' ? '1' : '0');
          walk(n, el); dst.appendChild(el);
        } else walk(n, dst);
      }
    }
  })(doc.body, out);
  return out.innerHTML;
}
const toHtml = body => !body ? '' : body.startsWith(MARK) ? cleanHtml(body.slice(MARK.length))
  : body.split('\n').map(l => '<p>' + (esc(l) || '<br>') + '</p>').join('');
function toText(body) {
  if (!body) return '';
  let v = textCache.get(body); if (v !== undefined) return v;
  if (body.startsWith(MARK)) {
    const html = body.slice(MARK.length).replace(/<\/?(p|div|li|ul|ol|h[1-3]|pre)\b[^>]*>|<br\s*\/?>/gi, ' ');
    v = new DOMParser().parseFromString(html, 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
  } else v = body;
  if (textCache.size > 500) textCache.clear();
  textCache.set(body, v); return v;
}
const setEditor = body => { ed.innerHTML = toHtml(body); ed.scrollTop = 0; };
const serialize = () => (!ed.textContent.trim() && !ed.querySelector('ul,ol,pre,h1,h2,h3')) ? '' : MARK + ed.innerHTML;

function selNode(tag) {
  const s = getSelection(); let n = s.rangeCount ? s.anchorNode : null;
  while (n && n !== ed) { if (n.nodeType === 1 && n.tagName === tag) return n; n = n.parentNode; }
  return null;
}
const inCheckUl = () => { const u = selNode('UL'); return u && u.dataset.check === '1' ? u : null; };
const markItems = ul => ul.querySelectorAll(':scope > li').forEach(li => { if (!li.dataset.done) li.dataset.done = '0'; });

function cmd(c, v) { ed.focus(); document.execCommand(c, false, v); edit(); updateFmt(); }
function toggleCheck() {
  ed.focus();
  const ul = selNode('UL');
  if (ul && ul.dataset.check === '1') document.execCommand('insertUnorderedList');   // back to normal text
  else if (ul) { ul.dataset.check = '1'; markItems(ul); }                             // bullets -> checklist
  else { document.execCommand('insertUnorderedList'); const nu = selNode('UL'); if (nu) { nu.dataset.check = '1'; markItems(nu); } }
  edit(); updateFmt();
}
function updateFmt() {
  if (document.activeElement !== ed) return;
  const q = c => { try { return document.queryCommandState(c); } catch { return false; } };
  $$('#fmt [data-cmd]').forEach(b => {
    const c = b.dataset.cmd; let on = false;
    if (['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList'].includes(c)) on = q(c);
    if (c === 'insertUnorderedList' && inCheckUl()) on = false;
    if (c === 'check') on = !!inCheckUl();
    b.classList.toggle('on', on);
  });
}
function toggleMenu(btn) {
  const m = $('#fmtMenu');
  if (!m.hidden) { m.hidden = true; return; }
  const br = btn.getBoundingClientRect(), er = $('#ed').getBoundingClientRect();
  m.style.left = Math.max(4, br.left - er.left) + 'px'; m.style.top = (br.bottom - er.top + 4) + 'px'; m.hidden = false;
}
function bindEditor() {
  try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch {}
  ed.addEventListener('input', e => {
    if (e.inputType === 'insertParagraph') { const li = selNode('LI'); if (li && li.parentNode.dataset.check === '1') li.dataset.done = '0'; }
    if (!ed.textContent.trim() && !ed.querySelector('ul,ol,pre,h1,h2,h3') && ed.innerHTML) ed.innerHTML = '';
    edit(); updateFmt();
  });
  ed.addEventListener('paste', e => {
    e.preventDefault(); const cd = e.clipboardData; if (!cd) return;
    const html = cd.getData('text/html');
    if (html) document.execCommand('insertHTML', false, cleanHtml(html));
    else document.execCommand('insertText', false, cd.getData('text/plain'));
  });
  ed.addEventListener('drop', e => {
    e.preventDefault(); const tx = e.dataTransfer && e.dataTransfer.getData('text/plain');
    if (tx) document.execCommand('insertText', false, tx);
  });
  ed.addEventListener('mousedown', e => {   // tap the circle to tick a checklist item
    const li = e.target; if (!li || li.tagName !== 'LI' || !li.parentNode || li.parentNode.dataset.check !== '1') return;
    if (e.clientX - li.getBoundingClientRect().left < parseFloat(getComputedStyle(li).paddingLeft)) {
      e.preventDefault(); li.dataset.done = li.dataset.done === '1' ? '0' : '1'; edit();
    }
  });
  ed.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') { e.preventDefault(); toggleCheck(); }
  });
  $('#title').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ed.focus(); } });
  const bar = e => {
    const b = e.target.closest('[data-cmd]'); if (!b) return;
    const c = b.dataset.cmd;
    if (c === 'menu') return toggleMenu(b);
    if (c === 'check') return toggleCheck();
    if (c === 'block') { $('#fmtMenu').hidden = true; return cmd('formatBlock', '<' + b.dataset.v + '>'); }
    cmd(c);
  };
  ['#fmt', '#fmtMenu'].forEach(s => {
    $(s).addEventListener('mousedown', e => e.preventDefault());   // keep editor focus + selection
    $(s).addEventListener('click', bar);
  });
  document.addEventListener('mousedown', e => { if (!e.target.closest('#fmtMenu') && !e.target.closest('[data-cmd=menu]')) $('#fmtMenu').hidden = true; });
  document.addEventListener('selectionchange', updateFmt);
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
  return notes.filter(n => !f || (n.title + ' ' + toText(n.body)).toLowerCase().includes(f))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) ||
      (S.sort === 'title' ? (a.title || '').localeCompare(b.title || '') : b[key] - a[key]));
}
const PIN = '<svg viewBox="0 0 24 24"><path d="M12 17v5M9 3h6l-1 7 3 3v2H7v-2l3-3z"/></svg>';

function renderList() {
  const a = sorted(), el = $('#list');
  if (!a.length) { el.innerHTML = `<div class="none">${esc(q ? t('noResults') : t('emptyList'))}</div>`; return; }
  el.innerHTML = a.map(n => `<button class="card${n.id === cur ? ' on' : ''}" data-id="${esc(n.id)}">
    <span class="ct">${n.pinned ? `<span class="pn">${PIN}</span>` : ''}${esc(n.title || t('untitled'))}</span>
    <span class="cs"><span class="cd">${fmt(n.updated)}</span>${esc(toText(n.body).replace(/\s+/g, ' ').slice(0, 140)) || '&nbsp;'}</span></button>`).join('');
}

function paintFoot() {
  const n = get(), f = $('#foot');
  if (!n || !S.wordCount) { f.hidden = true; return; }
  f.hidden = false;
  const tx = toText(n.body).trim(), w = tx ? tx.split(/\s+/).length : 0;
  f.textContent = `${w} ${t('words')} · ${tx.length} ${t('chars')}`;
}
function paintEditor() {
  const n = get(); if (!n) return;
  $('#pinBtn').classList.toggle('on', !!n.pinned);
  paintFoot();
}
function setStatus(saved) {
  const s = $('#status'); s.dataset.state = saved ? 'saved' : 'unsaved'; s.textContent = t(saved ? 'saved' : 'unsaved');
}

function open(id) {
  const n = notes.find(x => x.id === id); if (!n) return;
  cur = id; dirty = false;
  $('#edEmpty').hidden = true; $('#ed').hidden = false;
  $('#title').value = n.title; setEditor(n.body);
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
  n.title = $('#title').value; n.body = serialize(); n.updated = Date.now();
  dirty = true; setStatus(false); paintFoot();
  clearTimeout(saveT); if (S.autosave) saveT = setTimeout(commit, 350);
}
function commit() { clearTimeout(saveT); persist(); dirty = false; setStatus(true); renderList(); push(get()); }
function remove() {
  const n = get(); if (!n) return;
  if (S.confirmDelete && !confirm(t('confirmDelete'))) return;
  notes = notes.filter(x => x !== n); dirty = false; persist(); closeEditor(); delRemote([n.id]); toast(t('deleted'));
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
      persist(); renderList(); if (cur) { const n = get(); n ? open(cur) : closeEditor(); } pushSettings(); syncNow();
      toast(t('imported').replace('{n}', c));
    } catch { toast(t('importFail')); }
  };
  rd.readAsText(file);
}

/* ---------- account & sync ---------- */
const pendingDel = new Set(read(LS_DEL, []));
const savePending = () => write(LS_DEL, [...pendingDel]);

async function api(method, url, body) {
  let res;
  try {
    res = await fetch(url, { method, credentials: 'same-origin', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
  } catch { throw Object.assign(new Error('network'), { code: 'network' }); }
  let data = null; try { data = await res.json(); } catch {}
  if (!res.ok) throw Object.assign(new Error('api'), { code: (data && data.error) || 'generic', status: res.status });
  return data;
}
const errMsg = e => { const k = 'err.' + e.code; return t(k) !== k ? t(k) : t('err.generic'); };
const wire = n => ({ id: n.id, title: n.title, body: n.body, color: n.color || 0, pinned: !!n.pinned, created: n.created, updated: n.updated });
const lostSession = () => { user = null; paintAccount(); showAuth('login'); };

function paintAccount() {
  $('#acctSignedIn').hidden = !user; $('#acctGuest').hidden = !!user;
  if (user) $('#acctWho').textContent = t('acct.signedInAs').replace('{email}', user.email);
}

async function syncNow() {
  if (!user || syncing) return;
  syncing = true; let again = false;
  try {
    const sent = [...pendingDel];
    const r = await api('POST', '/api/sync', { notes: notes.map(wire), deleted: sent });
    sent.forEach(id => pendingDel.delete(id)); savePending(); again = pendingDel.size > 0;
    const before = cur && get() ? get().updated : 0;
    const local = new Map(notes.map(n => [n.id, n]));
    notes = r.notes.filter(n => !pendingDel.has(n.id)).map(n => { const l = local.get(n.id); return l && l.updated > n.updated ? l : n; });
    persist();
    if (cur) { const n = get(); if (!n) closeEditor(); else if (!dirty && n.updated !== before) open(cur); }
    renderList();
  } catch (e) {
    if (e.status === 401) lostSession(); else if (e.code === 'network') toast(t('offline'));
  } finally { syncing = false; }
  if (again) syncNow();
}
function push(n) {
  if (!user || !n) return;
  api('PUT', '/api/notes/' + encodeURIComponent(n.id), wire(n)).catch(e => {
    if (e.status === 401) lostSession(); else if (e.code === 'network') toast(t('offline'));
  });
}
function delRemote(ids) { if (!user) return; ids.forEach(i => pendingDel.add(i)); savePending(); syncNow(); }
function pushSettings() {
  if (!user) return;
  clearTimeout(setT); setT = setTimeout(() => api('PUT', '/api/settings', S).catch(() => {}), 500);
}

let authMode = 'login';
function setAuthMode(m) {
  authMode = m;
  $$('#authTabs button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  $('#aNameWrap').hidden = m !== 'signup';
  $('#aSubmit').textContent = t(m === 'signup' ? 'auth.submitSignup' : 'auth.submitLogin');
  $('#aPw').autocomplete = m === 'signup' ? 'new-password' : 'current-password';
  $('#aErr').textContent = '';
}
function showAuth(mode) { setAuthMode(mode || authMode); $('#auth').hidden = false; $('#aEmail').focus(); }
function hideAuth() { $('#auth').hidden = true; }

async function onLogin(u, quiet) {
  user = u; try { localStorage.removeItem(LS_GUEST); } catch {}
  notes = notes.filter(n => !(n.id === 'welcome' && n.created === n.updated)); persist(); // drop untouched guest welcome note
  $('#aPw').value = ''; hideAuth();
  if (u.settings && Object.keys(u.settings).length) {
    Object.keys(DEF).forEach(k => { if (k in u.settings && typeof u.settings[k] === typeof DEF[k]) S[k] = u.settings[k]; });
    if (OLD_ACCENTS.includes(S.accent)) { S.accent = DEF.accent; pushSettings(); }
    write(SK, S); apply(); sync();
  } else pushSettings();
  paintAccount(); setAuthMode(authMode); renderList(); paintEditor();
  await syncNow();
  if (!quiet) toast(t('welcomeBack').replace('{name}', u.name));
}
async function submitAuth(e) {
  e.preventDefault();
  const btn = $('#aSubmit'); btn.disabled = true; $('#aErr').textContent = '';
  try {
    const body = { email: $('#aEmail').value.trim(), password: $('#aPw').value };
    if (authMode === 'signup') body.name = $('#aName').value.trim();
    const r = await api('POST', authMode === 'signup' ? '/api/signup' : '/api/login', body);
    await onLogin(r.user);
  } catch (err) { $('#aErr').textContent = errMsg(err); }
  finally { btn.disabled = false; }
}
function wipeLocal() { try { [NK, LS_DEL, LS_GUEST].forEach(k => localStorage.removeItem(k)); } catch {} }
async function logout() {
  try { await api('POST', '/api/logout'); } catch {}
  wipeLocal(); location.reload();
}
async function deleteAccount() {
  if (!confirm(t('acct.delete.confirm'))) return;
  const pw = prompt(t('acct.delete.pw')); if (pw == null) return;
  try { await api('DELETE', '/api/account', { password: pw }); } catch (e) { toast(errMsg(e)); return; }
  wipeLocal(); location.reload();
}
async function boot() {
  try { const r = await api('GET', '/api/me'); await onLogin(r.user, true); }
  catch (e) { if (e.status === 401 && !localStorage.getItem(LS_GUEST)) showAuth('login'); }
}

/* ---------- events ---------- */
function init() {
  apply(); bind(); sync(); renderList();

  $$('.nav-btn').forEach(b => b.addEventListener('click', () => view(b.dataset.nav)));
  $('#newBtn').addEventListener('click', create);
  $('#search').addEventListener('input', e => { q = e.target.value; renderList(); });
  $('#list').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) { if (dirty) commit(); open(c.dataset.id); } });
  $('#title').addEventListener('input', edit);
  bindEditor();
  $('#saveBtn').addEventListener('click', () => { commit(); toast(t('saved')); });
  $('#backBtn').addEventListener('click', () => { if (dirty) commit(); closeEditor(); });
  $('#pinBtn').addEventListener('click', () => { const n = get(); if (!n) return; n.pinned = !n.pinned; commit(); paintEditor(); });
  $('#delBtn').addEventListener('click', remove);
  $('#exportBtn').addEventListener('click', exportData);
  $('#importBtn').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) importData(f); e.target.value = ''; });
  $('#clearBtn').addEventListener('click', () => {
    if (!confirm(t('clear.confirm'))) return;
    const ids = notes.map(n => n.id); notes = []; dirty = false; persist(); closeEditor(); delRemote(ids); toast(t('cleared'));
  });
  $('#resetBtn').addEventListener('click', () => {
    APPEARANCE.forEach(k => S[k] = DEF[k]); write(SK, S); apply(); sync(); pushSettings(); toast(t('reset.done'));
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

  $('#authForm').addEventListener('submit', submitAuth);
  $('#authTabs').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (b) setAuthMode(b.dataset.m); });
  $('#aGuest').addEventListener('click', () => { try { localStorage.setItem(LS_GUEST, '1'); } catch {} hideAuth(); });
  $('#acctSignin').addEventListener('click', () => showAuth('signup'));
  $('#acctLogout').addEventListener('click', logout);
  $('#acctDelete').addEventListener('click', deleteAccount);
  window.addEventListener('online', syncNow);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
  setAuthMode('login'); paintAccount();

  view(location.hash.slice(1));
  const first = sorted()[0];
  if (first && innerWidth > 820) open(first.id);
  boot();
}
init();
})();
