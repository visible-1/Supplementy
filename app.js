// Supplementy — reaction & trigger diary.
// All data stays in this browser (localStorage). No server, no tracking.
(function () {
  'use strict';

  const KEY = 'supplementy.reactions.v1';
  const $ = (sel) => document.querySelector(sel);

  // ---------- storage ----------
  let storageOk = true;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      storageOk = false;
      return [];
    }
  }
  function save(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
      return true;
    } catch (e) {
      storageOk = false;
      showStorageWarning();
      return false;
    }
  }
  function showStorageWarning() {
    const w = $('#storage-warning');
    w.textContent = 'This browser is not saving data (private mode or storage blocked). Entries will be lost when you close the page.';
    w.hidden = false;
  }
  // Ask the browser not to clear our data under storage pressure.
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  let entries = load();
  if (!storageOk) showStorageWarning();

  // ---------- helpers ----------
  function nowLocalInput() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }
  function fmtDate(isoLocal) {
    const d = new Date(isoLocal);
    if (isNaN(d)) return isoLocal;
    return d.toLocaleString('en-IE', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text; // textContent: never inject HTML
    return e;
  }
  function download(filename, content, type) {
    const blob = new Blob([content], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }
  const today = () => new Date().toISOString().slice(0, 10);

  // ---------- summary ----------
  function renderStats() {
    const box = $('#stats');
    box.replaceChildren();
    const year = String(new Date().getFullYear());
    const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
    const thisYear = entries.filter((e) => e.when.startsWith(year));
    const last30 = entries.filter((e) => new Date(e.when).getTime() >= cutoff);
    const steroids = thisYear.filter((e) => e.treatment.includes('Steroids')).length;
    const epi = thisYear.filter((e) => e.treatment.includes('EpiPen')).length;
    const counts = {};
    entries.forEach((e) => { counts[e.triggerType] = (counts[e.triggerType] || 0) + 1; });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

    const grid = el('div', 'stats');
    [
      [last30.length, 'reactions, last 30 days'],
      [thisYear.length, 'reactions in ' + year],
      [steroids, 'steroid courses in ' + year],
      [epi, 'EpiPen uses in ' + year],
      [top ? top[0] : '—', 'most common trigger'],
    ].forEach(([v, label]) => {
      const s = el('div', 'stat');
      s.append(el('b', null, String(v)), el('span', null, label));
      grid.append(s);
    });
    box.append(grid);
  }

  // ---------- list ----------
  function renderList() {
    const list = $('#entries');
    list.replaceChildren();
    const sorted = [...entries].sort((a, b) => b.when.localeCompare(a.when));
    $('#empty').hidden = sorted.length > 0;
    sorted.forEach((e) => {
      const li = el('li', 'entry');
      const head = el('header');
      head.append(
        el('h3', null, e.triggerType + (e.triggerDetail ? ' — ' + e.triggerDetail : '')),
        el('span', 'sev sev-' + e.severity, e.severity)
      );
      li.append(head, el('p', 'muted', fmtDate(e.when)));
      if (e.symptoms.length) li.append(el('p', null, 'Symptoms: ' + e.symptoms.join(', ')));
      if (e.treatment.length) li.append(el('p', null, 'Used: ' + e.treatment.join(', ')));
      if (e.recovery) li.append(el('p', null, 'Recovery: ' + e.recovery));
      if (e.notes) li.append(el('p', 'muted', e.notes));
      const del = el('button', 'del ghost', 'Delete');
      del.type = 'button';
      del.addEventListener('click', () => {
        if (!confirm('Delete this entry?')) return;
        entries = entries.filter((x) => x.id !== e.id);
        save(entries);
        render();
      });
      li.append(del);
      list.append(li);
    });
  }

  function render() { renderStats(); renderList(); }

  // ---------- form ----------
  const form = $('#entry-form');
  function openForm() {
    form.reset();
    form.elements.when.value = nowLocalInput();
    const live = $('#voice-live'); live.hidden = true; live.textContent = '';
    form.hidden = false;
    $('#new-btn').hidden = true;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function closeForm() {
    form.hidden = true;
    $('#new-btn').hidden = false;
  }
  $('#new-btn').addEventListener('click', openForm);
  $('#cancel-btn').addEventListener('click', closeForm);

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const entry = {
      id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()),
      when: fd.get('when'),
      triggerType: fd.get('triggerType'),
      triggerDetail: (fd.get('triggerDetail') || '').trim(),
      symptoms: fd.getAll('symptoms'),
      severity: fd.get('severity'),
      treatment: fd.getAll('treatment'),
      recovery: (fd.get('recovery') || '').trim(),
      notes: (fd.get('notes') || '').trim(),
      created: new Date().toISOString(),
    };
    entries.push(entry);
    save(entries);
    closeForm();
    render();
  });

  // ---------- voice entry ----------
  // Turns a spoken description into ticks on the form. Pure function so it can be tested.
  const WORDNUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, half: 0.5 };
  const RULES = {
    triggerType: [
      ['Chemical', /\b(chemical|paint|glue|clean(er|ing)|bleach|spray|perfume|fragrance|scent|fumes?|smoke|solvent|polish|varnish|aftershave|air freshener)/],
      ['Dust', /\b(dust\w*|hoover\w*|vacuum\w*|mites?)\b/],
      ['Food', /\b(food|ate|eating|eaten|meal|dinner|lunch|breakfast|snack|restaurant|takeaway)\b/],
    ],
    symptoms: [
      ['Hives/itch', /\b(hives|itch\w*|rash|welts?)\b/],
      ['Flushing', /\bflush\w*/],
      ['Stomach/bloating', /\b(stomach|bloat\w*|cramps?|nause\w*|vomit\w*|diarrh\w*|belly)\b/],
      ['Wheeze/breathing', /\b(wheez\w*|breath\w*|chest)\b/],
      ['Throat swelling', /\b(throat|swallow\w*|tongue|lips? swell\w*)\b/],
      ['Faint/dizzy', /\b(faint\w*|dizz\w*|passed out|light ?headed)\b/],
      ['Racing heart', /\b(heart|palpitation\w*|racing pulse)\b/],
      ['Brain fog', /\b(brain fog|foggy|fog)\b/],
      ['Headache', /\b(headache|migraine)\b/],
    ],
    treatment: [
      ['EpiPen', /\b(epi ?pen|adrenaline|epinephrine|jext)\b/],
      ['Inhaler', /\b(inhaler|ventolin|puffer|blue pump)\b/],
      ['Antihistamine', /\b(antihistamines?|cetirizine|zirtek|fexofenadine|telfast|loratadine|clarityn|piriton|hydroxyzine)\b/],
      ['Steroids', /\b(steroids?|prednisolone|pred|dexamethasone)\b/],
      ['Called 112/999', /\b(112|999|ambulance|paramedics?)\b/],
      ['Hospital/A&E', /\b(hospital|a ?(and|&) ?e|emergency department|casualty)\b/],
    ],
  };
  function parseSpeech(raw) {
    const t = ' ' + raw.toLowerCase() + ' ';
    // "no hives", "without wheezing", "didn't use the inhaler": drop the negated phrase before matching.
    const text = t.replace(/\b(no|without|never|(?:didn'?t|did not|not)(?:\s+(?:use|need|have|take|get))?)\s+(the\s+|any\s+|my\s+|an?\s+)?[\w-]+(\s[\w-]+)?/g, ' ');
    const out = { triggerType: null, symptoms: [], treatment: [], severity: null, recovery: null };
    for (const [val, re] of RULES.triggerType) { if (re.test(text)) { out.triggerType = val; break; } }
    for (const [val, re] of RULES.symptoms) if (re.test(text)) out.symptoms.push(val);
    for (const [val, re] of RULES.treatment) if (re.test(text)) out.treatment.push(val);
    if (/\b(severe|very bad|really bad|terrible|awful|worst)\b/.test(text)) out.severity = 'Severe';
    else if (/\b(moderate|medium|quite bad)\b/.test(text)) out.severity = 'Moderate';
    else if (/\b(mild|slight|minor)\b/.test(text)) out.severity = 'Mild';
    const m = t.match(/\b(\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|twelve|half an?)\s+(minute|min|hour|day|week)s?\b/);
    if (m) {
      const n = /^\d/.test(m[1]) ? Number(m[1]) : (WORDNUM[m[1].split(' ')[0]] ?? m[1]);
      const unit = m[2] === 'min' ? 'minute' : m[2];
      out.recovery = n === 0.5 ? 'half an ' + unit : n + ' ' + unit + (n === 1 ? '' : 's');
    }
    return out;
  }
  window.SupplementyParse = parseSpeech; // for testing

  function applyParsed(p, transcript) {
    const setChecks = (name, values) => values.forEach((v) => {
      const box = form.querySelector('input[name="' + name + '"][value="' + CSS.escape(v) + '"]');
      if (box) box.checked = true;
    });
    if (p.triggerType) setChecks('triggerType', [p.triggerType]);
    if (p.severity) setChecks('severity', [p.severity]);
    setChecks('symptoms', p.symptoms);
    setChecks('treatment', p.treatment);
    if (p.recovery && !form.elements.recovery.value) form.elements.recovery.value = p.recovery;
    const notes = form.elements.notes;
    notes.value = (notes.value ? notes.value + '\n' : '') + '🎤 ' + transcript;
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    $('#voice').hidden = false;
    const btn = $('#voice-btn');
    const live = $('#voice-live');
    let rec = null;
    let finalText = '';
    btn.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      rec = new SR();
      rec.lang = 'en-IE';
      rec.interimResults = true;
      rec.continuous = true;
      finalText = '';
      rec.onresult = (ev) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const r = ev.results[i];
          if (r.isFinal) finalText += r[0].transcript + ' ';
          else interim += r[0].transcript;
        }
        live.hidden = false;
        live.textContent = (finalText + interim).trim() || '…';
      };
      rec.onerror = (ev) => {
        live.hidden = false;
        live.textContent = ev.error === 'not-allowed'
          ? 'Microphone blocked. Allow the microphone for this site in your browser settings.'
          : 'Voice error: ' + ev.error + '. Try again, or use the keyboard 🎤.';
      };
      rec.onend = () => {
        btn.classList.remove('listening');
        btn.textContent = '🎤 Speak the entry';
        const text = finalText.trim();
        rec = null;
        if (text) {
          applyParsed(parseSpeech(text), text);
          live.textContent = '“' + text + '” — filled in below. Check the ticks, then Save.';
        }
      };
      rec.start();
      btn.classList.add('listening');
      btn.textContent = '■ Stop listening';
      live.hidden = false;
      live.textContent = 'Listening…';
    });
  } else {
    $('#voice-unsupported').hidden = false;
  }

  // ---------- export / import ----------
  $('#export-json').addEventListener('click', () => {
    download('supplementy-backup-' + today() + '.json',
      JSON.stringify({ app: 'supplementy', version: 1, reactions: entries }, null, 2),
      'application/json');
  });

  function csvCell(v) {
    const s = Array.isArray(v) ? v.join('; ') : String(v ?? '');
    return '"' + s.replace(/"/g, '""') + '"';
  }
  $('#export-csv').addEventListener('click', () => {
    const cols = ['when', 'triggerType', 'triggerDetail', 'symptoms', 'severity', 'treatment', 'recovery', 'notes'];
    const head = ['Date/time', 'Trigger type', 'Trigger detail', 'Symptoms', 'Severity', 'Treatment', 'Recovery', 'Notes'];
    const rows = [...entries].sort((a, b) => a.when.localeCompare(b.when))
      .map((e) => cols.map((c) => csvCell(c === 'when' ? e.when.replace('T', ' ') : e[c])).join(','));
    // BOM so Excel opens accents correctly
    download('reactions-' + today() + '.csv', '﻿' + [head.map(csvCell).join(','), ...rows].join('\r\n'), 'text/csv');
  });

  $('#import-json').addEventListener('change', async (ev) => {
    const file = ev.target.files[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const incoming = Array.isArray(data) ? data : data.reactions;
      if (!Array.isArray(incoming)) throw new Error('No reactions found in file');
      const ids = new Set(entries.map((e) => e.id));
      const valid = incoming.filter((e) => e && e.id && e.when && !ids.has(e.id))
        .map((e) => ({ symptoms: [], treatment: [], ...e }));
      entries = entries.concat(valid);
      save(entries);
      render();
      alert('Restored ' + valid.length + ' entr' + (valid.length === 1 ? 'y' : 'ies') + '.');
    } catch (e) {
      alert('Could not read that file: ' + e.message);
    }
  });

  render();
})();
