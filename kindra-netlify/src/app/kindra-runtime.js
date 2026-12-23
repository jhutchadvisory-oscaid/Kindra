/* Kindra demo runtime
 * Kindra was built to run inside Claude, which supplies AI, storage, voice and
 * connectors through window.claude.use(name). This file supplies the same calls
 * for a normal website, so the app runs on Netlify with no server at all.
 *
 *  - storage:   none here, so Kindra keeps each visitor's data in their own browser
 *  - AI:        demo mode. Every AI button returns a sample answer in the right
 *               shape and a small notice says AI is disconnected
 *  - voice:     the browser's own speech (read aloud) and speech recognition
 *  - downloads: saved straight from the browser
 *  - email, calendar and file uploads: not connected in the demo
 *
 * To switch real AI on later, set KINDRA_AI_ENDPOINT below to a server
 * endpoint that accepts {prompt, webSearch, images} and returns JSON.
 */
(function () {
  'use strict';
  var KINDRA_AI_ENDPOINT = ''; // e.g. '/api/ai' once a real AI function exists

  /* ---------- the "AI disconnected" notice ---------- */
  var lastNote = 0;
  function aiNotice() {
    var now = Date.now();
    if (now - lastNote < 4000) return;
    lastNote = now;
    var old = document.getElementById('kdemo-note');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'kdemo-note';
    el.setAttribute('role', 'status');
    el.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9.5 13.9 11.4 12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M5 19l1.5-1.5M19 19l-1.5-1.5"/></svg>' +
      '<div><b>AI is disconnected in this demo</b><span>You are seeing a sample answer so you can see how this works.</span></div>' +
      '<button aria-label="Close">&times;</button>';
    el.querySelector('button').onclick = function () { el.remove(); };
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });
    setTimeout(function () { el.classList.remove('in'); setTimeout(function () { el.remove(); }, 600); }, 7000);
  }
  var css = document.createElement('style');
  css.textContent =
    '#kdemo-note{position:fixed;left:50%;bottom:96px;z-index:3000;display:flex;align-items:flex-start;gap:12px;max-width:min(440px,calc(100vw - 28px));' +
    'padding:14px 16px;border-radius:16px;background:#14182a;color:#fff;box-shadow:0 20px 50px rgba(10,15,40,.35);font:14px/1.45 Inter,system-ui,sans-serif;' +
    'opacity:0;transform:translate(-50%,16px);transition:opacity .6s cubic-bezier(.16,.8,.2,1),transform .6s cubic-bezier(.16,.8,.2,1)}' +
    '#kdemo-note.in{opacity:1;transform:translate(-50%,0)}#kdemo-note svg{color:#8f9bff;flex:none;margin-top:2px}' +
    '#kdemo-note b{display:block;font-weight:600}#kdemo-note span{display:block;color:#b5bad3;font-size:13px}' +
    '#kdemo-note button{border:0;background:none;color:#8a90ad;font-size:22px;line-height:1;cursor:pointer;padding:0 0 0 6px;min-width:28px;min-height:28px}' +
    '@media(min-width:961px){#kdemo-note{bottom:28px}}';
  document.head.appendChild(css);

  /* ---------- demo answers in the shape each prompt asks for ---------- */
  var LONG = 'This is a sample answer. Kindra AI is disconnected in this demo, so every AI button returns the same example text. Once AI is connected, this is where Kindra writes from your own clients, deals, plans and people.';
  var SHORT = 'Sample answer from Kindra AI';
  var LONGKEYS = /^(text|body|draft|content|summary|answer|post|notes?|desc|description|message|email|reply|why|reason|feedback|narrative|overview|brief|detail|explanation|insight|status|report)$/i;
  var NUMKEYS = /^(s|score|confidence|prob|probability|weight|limit|mins|minutes|days|hours|value|amount|cost|price|count|n|level|strength|rating|fit|pct|percent|year|qty|sev|severity|impact|likelihood|budget|target|wordcount|words)$/i;
  var DATEKEYS = /^(date|end|start|deadline|due|clar|pres|award|renewal|when|by|until|expires?|close|closes)$/i;
  function inDays(n) { var d = new Date(Date.now() + n * 864e5); return d.toISOString().slice(0, 10); }
  function numFor(k) {
    k = k.toLowerCase();
    if (/score|confidence|prob|fit|pct|percent|strength|rating/.test(k)) return 72;
    if (/weight/.test(k)) return 20; if (/limit|words/.test(k)) return 500; if (/mins|minutes/.test(k)) return 30;
    if (/days/.test(k)) return 5; if (/level|sev|impact|likelihood/.test(k)) return 3; if (/year/.test(k)) return new Date().getFullYear();
    if (/value|amount|cost|price|budget|target/.test(k)) return 50000; return 3;
  }
  function strFor(k, hint) {
    var q = hint && hint.match(/["']([^"']+)["']/);
    if (q) return q[1];
    if (/view|go|route/i.test(k)) return 'home';
    if (/url|link|website|linkedin/i.test(k)) return '';
    if (/email/i.test(k) && !/body/i.test(k)) return '';
    if (DATEKEYS.test(k)) return inDays(21);
    if (/^(id|type|kind|kp|prop|sector|sec|tone|stage|status|lbl|level)$/i.test(k)) return k === 'sec' ? 'Quality' : '';
    if (LONGKEYS.test(k)) return LONG;
    if (/^(subject|title|name|heading|headline|idea|label|q|question|course|module|theme|point|opener|talkingPoint|step|task|risk|who|role|company|buyer|from|location)$/i.test(k)) return SHORT;
    return SHORT;
  }

  /* a forgiving reader for schemas written like {a, b:[{c,d}], e (or ""), f:[3 strings]} */
  function parseSchema(src) {
    var i = 0;
    function ws() { while (i < src.length && /\s/.test(src[i])) i++; }
    function skipTo(stops) { var d = 0; while (i < src.length) { var c = src[i]; if (c === '(' || c === '{' || c === '[') d++; else if (c === ')' || c === '}' || c === ']') { if (d === 0) { if (stops.indexOf(c) >= 0) return; } else { d--; } } else if (d === 0 && stops.indexOf(c) >= 0) return; i++; } }
    function leaf(stops) { var s = i; skipTo(stops); return { leaf: src.slice(s, i).trim() }; }
    function val(stops) { ws(); if (src[i] === '{') return obj(); if (src[i] === '[') return arr(); return leaf(stops); }
    function arr() {
      i++; ws(); var inner;
      if (src[i] === ']') inner = { leaf: '' };
      else inner = val(',]');
      skipTo(']'); i++;
      var n = 3; var m = inner.leaf && inner.leaf.match(/(\d+)/); if (m) n = Math.min(+m[1], 6);
      return { arr: inner, n: n };
    }
    function obj() {
      i++; var keys = [];
      while (i < src.length) {
        ws(); if (src[i] === '}') { i++; break; }
        if (src[i] === ',') { i++; continue; }
        var m = src.slice(i).match(/^["']?([A-Za-z_][\w]*)["']?/);
        if (!m) { skipTo(',}'); continue; }
        i += m[0].length; ws();
        var spec = { leaf: '' };
        if (src[i] === ':') { i++; spec = val(',}'); }
        else if (src[i] === '(') { var s = i; skipTo(',}'); spec = { leaf: src.slice(s, i) }; }
        keys.push([m[1], spec]);
        skipTo(',}');
      }
      return { obj: keys };
    }
    ws();
    if (src[i] === '{') return obj();
    if (src[i] === '[') return arr();
    return null;
  }
  function singular(k) { return k.replace(/ies$/, 'y').replace(/s$/, ''); }
  function gen(key, spec, depth) {
    if (depth > 6) return SHORT;
    if (spec.obj) { var o = {}; spec.obj.forEach(function (kv) { o[kv[0]] = gen(kv[0], kv[1], depth + 1); }); return o; }
    if (spec.arr) {
      var out = []; var n = spec.arr.obj ? Math.min(spec.n, 3) : spec.n;
      for (var j = 0; j < n; j++) {
        var v = gen(singular(key), spec.arr, depth + 1);
        if (typeof v === 'string' && v === SHORT && n > 1) v = SHORT + ' ' + (j + 1);
        if (v && typeof v === 'object' && !Array.isArray(v)) { for (var kk in v) { if (typeof v[kk] === 'string' && v[kk] === SHORT) v[kk] = SHORT + ' ' + (j + 1); } }
        out.push(v);
      }
      return out;
    }
    var h = (spec.leaf || '').toLowerCase();
    if (/\bnumber\b|\binteger\b|\d+\s*(?:-|to)\s*\d+|0-100|1-5|percentage|pence|pounds|£/.test(h) || (NUMKEYS.test(key) && !/string/.test(h))) return numFor(key);
    if (/\btrue\b|\bfalse\b|boolean/.test(h)) return true;
    if (/array|list|\[\]/.test(h)) return [SHORT];
    return strFor(key, spec.leaf);
  }
  function fallback() {
    return { text: LONG, answer: LONG, draft: LONG, body: LONG, summary: LONG, subject: SHORT, title: SHORT, name: SHORT, opener: SHORT, idea: SHORT,
      points: [SHORT + ' 1', SHORT + ' 2', SHORT + ' 3'], items: [], questions: [], tasks: [], steps: [], links: [], signals: [], news: [], notices: [], people: [], sources: [] };
  }
  function demoAnswer(prompt) {
    var p = String(prompt || '');
    var re = /(?:return|reply with|respond with|answer with|output)\s+(?:only\s+)?(?:valid\s+|strict\s+|compact\s+)?json[^{\[\n]{0,80}([{\[])/ig, m, at = -1;
    while ((m = re.exec(p))) at = m.index + m[0].length - 1;
    if (at < 0) { var j = p.search(/json/i); if (j >= 0) { var b = p.slice(j).search(/[{\[]/); if (b >= 0 && b < 120) at = j + b; } }
    if (at < 0) { var nl = prose(p); return nl || fallback(); }
    try {
      var spec = parseSchema(p.slice(at));
      if (!spec) return fallback();
      var out = gen('root', spec, 0);
      if (spec.obj && !spec.obj.length) return fallback();
      return out;
    } catch (e) { return fallback(); }
  }

  /* schemas written in words: "a JSON object with keys buyer (text), value (number), questions (array of {sec, q})" */
  function prose(p) {
    var m = p.match(/json(?: object)? with (?:the )?(?:keys|fields)\s*:?\s*/i);
    if (!m) return null;
    var src = p.slice(m.index + m[0].length), i = 0, d = 0, cur = '', parts = [];
    for (; i < src.length && i < 4000; i++) {
      var c = src[i];
      if (c === '(' || c === '{' || c === '[') d++;
      if (c === ')' || c === '}' || c === ']') { if (d === 0) break; d--; }
      if (d === 0 && (c === ',' || c === '.' && /\s/.test(src[i + 1] || ' '))) { parts.push(cur); cur = ''; if (c === '.') break; continue; }
      cur += c;
    }
    if (cur.trim()) parts.push(cur);
    var o = {}, any = false;
    parts.forEach(function (raw) {
      var mm = raw.trim().replace(/^and\s+/i, '').match(/^["']?([A-Za-z_]\w*)["']?\s*(?:\(([\s\S]*)\))?/);
      if (!mm) return; any = true;
      var k = mm[1], desc = mm[2] || '';
      var ob = desc.match(/\{[\s\S]*\}/);
      if (/array|list/i.test(desc) && ob) { var sp = parseSchema(ob[0].replace(/:\s*[^,}]*/g, '')); o[k] = sp ? gen(k, { arr: sp, n: 3 }, 1) : []; }
      else if (/array|list|strings/i.test(desc)) { var n = (desc.match(/(\d+)/) || [0, 3])[1]; o[k] = gen(k, { arr: { leaf: 'string' }, n: Math.min(+n, 6) }, 1); }
      else if (/number|amount|£|pounds|integer/i.test(desc)) o[k] = numFor(k);
      else if (/date|yyyy/i.test(desc)) o[k] = inDays(21);
      else o[k] = strFor(k, '');
    });
    return any ? o : null;
  }

  function blobToB64(b) { return new Promise(function (res) { var r = new FileReader(); r.onload = function () { res(String(r.result).split(',')[1]); }; r.onerror = function () { res(null); }; r.readAsDataURL(b); }); }

  /* Only answer when a person has just pressed something. Background jobs, such as
     scheduled agents, get a quiet "not available" so they don't fill the review
     queue with sample text. */
  var lastGesture = 0;
  var NAV = '#signin,#launch,#topnav,#tabs,.stabs,.mtabs,nav,[data-go],[data-view],[data-tab],#kdemo-intro,#kdemo-note';
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    addEventListener(ev, function (e) {
      if (!e.isTrusted) return;
      var t = e.target && e.target.closest ? e.target : null;
      if (t && t.closest(NAV)) { lastGesture = 0; return; } // moving around the app is not asking AI for anything
      lastGesture = Date.now();
    }, true);
  });
  var sample = {
    limits: function () { return Promise.resolve({ images: true, webSearch: true }); },
    json: function (prompt, opts) {
      opts = opts || {};
      if (!KINDRA_AI_ENDPOINT) {
        if (Date.now() - lastGesture > 6000) return Promise.reject({ code: 'unavailable', message: 'AI is disconnected in this demo' });
        aiNotice();
        return new Promise(function (res) { setTimeout(function () { res(demoAnswer(prompt)); }, 700 + Math.random() * 500); });
      }
      return Promise.all((opts.images || []).map(function (b) { return b instanceof Blob ? blobToB64(b).then(function (d) { return d && { type: b.type || 'image/jpeg', data: d }; }) : null; }))
        .then(function (imgs) {
          return fetch(KINDRA_AI_ENDPOINT, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: prompt, webSearch: !!opts.webSearch, images: imgs.filter(Boolean) }) });
        })
        .then(function (r) { if (!r.ok) throw { code: 'error', message: 'AI request failed (' + r.status + ')' }; return r.json(); });
    }
  };
  sample.text = function (prompt, opts) { return sample.json(prompt + '\n\nReturn JSON {text}', opts).then(function (r) { return r && r.text || ''; }); };

  /* ---------- read aloud ---------- */
  var tts = window.speechSynthesis ? {
    speak: function (text) {
      return new Promise(function (res) {
        try {
          speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(String(text || ''));
          var v = speechSynthesis.getVoices().filter(function (x) { return /en-GB/i.test(x.lang); })[0];
          if (v) u.voice = v; u.lang = 'en-GB'; u.rate = 1;
          u.onend = u.onerror = function () { res(); };
          speechSynthesis.speak(u);
        } catch (e) { res(); }
      });
    },
    stop: function () { try { speechSynthesis.cancel(); } catch (e) {} return Promise.resolve(); }
  } : null;

  /* ---------- dictation ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function makeDictation() {
    var rec = null, partial = [], fin = [], state = [];
    function emit(list, v) { list.forEach(function (f) { try { f(v); } catch (e) {} }); }
    return {
      onPartial: function (f) { partial = [f]; }, onFinal: function (f) { fin = [f]; }, onState: function (f) { state = [f]; },
      start: function () {
        return new Promise(function (res, rej) {
          try {
            rec = new SR(); rec.lang = 'en-GB'; rec.continuous = true; rec.interimResults = true;
            rec.onstart = function () { emit(state, { state: 'listening' }); res(); };
            rec.onresult = function (e) {
              var interim = '';
              for (var k = e.resultIndex; k < e.results.length; k++) {
                var t = e.results[k][0].transcript;
                if (e.results[k].isFinal) emit(fin, { text: t.trim() }); else interim += t;
              }
              if (interim) emit(partial, { text: interim.trim() });
            };
            rec.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') rej({ code: 'not_granted' }); };
            rec.onend = function () { emit(state, { state: 'idle' }); };
            rec.start();
          } catch (e) { rej({ code: 'error' }); }
        });
      },
      stop: function () { try { rec && rec.stop(); } catch (e) {} return Promise.resolve(); }
    };
  }

  /* ---------- downloads ---------- */
  var downloads = {
    save: function (o) {
      return new Promise(function (res) {
        var data = o.data instanceof Blob ? o.data : new Blob([o.data], { type: o.type || 'application/octet-stream' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = o.filename || 'kindra-download';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); res(true); }, 400);
      });
    }
  };


  /* ---------- demo note and reset ---------- */
  function resetDemo() {
    if (!confirm('Reset the demo? This clears everything you have changed in this browser and starts again from the sample workspace.')) return;
    try { Object.keys(localStorage).forEach(function (k) { if (/^(lodestar|kindra)/i.test(k)) localStorage.removeItem(k); }); } catch (e) {}
    try { sessionStorage.clear(); } catch (e) {}
    location.reload();
  }
  window.kindraResetDemo = resetDemo;
  var css2 = document.createElement('style');
  css2.textContent =
    '#kdemo-intro{position:fixed;left:20px;bottom:24px;z-index:2500;width:min(360px,calc(100vw - 28px));padding:18px 18px 16px;border-radius:18px;background:#fff;color:#0e1120;' +
    'border:1px solid #e7e4dc;box-shadow:0 24px 60px rgba(20,30,70,.18);font:14px/1.5 Inter,system-ui,sans-serif;opacity:0;transform:translateY(16px);transition:opacity .7s cubic-bezier(.16,.8,.2,1),transform .7s cubic-bezier(.16,.8,.2,1)}' +
    '#kdemo-intro.in{opacity:1;transform:none}#kdemo-intro b{display:block;font-weight:600;font-size:15px;margin-bottom:4px}#kdemo-intro p{color:#5b5f70;margin:0}' +
    '#kdemo-intro .r{display:flex;gap:8px;margin-top:14px}#kdemo-intro button{font:600 13.5px Inter,system-ui,sans-serif;border-radius:10px;padding:9px 14px;cursor:pointer;border:1px solid #e3e0d7;background:#fff;color:#0e1120;min-height:40px}' +
    '#kdemo-intro button.p{background:#0e1120;color:#fff;border-color:#0e1120}' +
    '@media(max-width:960px){#kdemo-intro{left:14px;bottom:96px}}' +
    '.kdemo-reset{cursor:pointer;text-decoration:underline;text-underline-offset:2px}';
  document.head.appendChild(css2);
  function introSeen() { try { return localStorage.getItem('kindra_demo_intro') === '1'; } catch (e) { return true; } }
  function showIntro() {
    if (introSeen() || document.getElementById('kdemo-intro')) return;
    var el = document.createElement('div'); el.id = 'kdemo-intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'About this demo');
    el.innerHTML = '<b>You\'re in the Kindra demo</b><p>Explore freely. The clients and deals are sample data, your changes stay in this browser, and AI buttons show sample answers.</p><div class="r"><button class="p" data-k="ok">Got it</button><button data-k="reset">Reset demo</button></div>';
    el.addEventListener('click', function (e) {
      var k = e.target.closest('button') && e.target.closest('button').dataset.k; if (!k) return;
      try { localStorage.setItem('kindra_demo_intro', '1'); } catch (x) {}
      if (k === 'reset') { resetDemo(); return; }
      el.classList.remove('in'); setTimeout(function () { el.remove(); }, 700);
    });
    document.body.appendChild(el); requestAnimationFrame(function () { el.classList.add('in'); });
  }
  function tick() {
    var si = document.getElementById('signin');
    if (si) { var lg = si.querySelector('.silegal'); if (lg && !lg.querySelector('.kdemo-reset')) { var a = document.createElement('a'); a.className = 'kdemo-reset'; a.textContent = 'Reset demo'; a.onclick = resetDemo; lg.insertBefore(a, lg.firstChild); } return; }
    if (!document.getElementById('launch') && !document.getElementById('tour') && document.getElementById('topnav')) showIntro();
  }
  setInterval(tick, 1200);

  window.claude = {
    demo: true,
    use: function (name) {
      switch (name) {
        case 'sample': return Promise.resolve(sample);
        case 'tts': return Promise.resolve(tts);
        case 'dictation': return Promise.resolve(SR ? makeDictation() : null);
        case 'downloads': return Promise.resolve(downloads);
        default: return Promise.resolve(null); // db, assets, mcp: not connected in the demo
      }
    }
  };
  window.__kindraDemoAnswer = demoAnswer; // handy for testing
})();
