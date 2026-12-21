const ACCENTS = { green: 'GREEN / SOC', amber: 'AMBER / RETRO', cyan: 'CYAN / BLUE TEAM', red: 'RED / RED TEAM' };
function setAccent(name, x, y) {
  if (!ACCENTS[name]) return;
  const root = document.documentElement;
  if (x != null) { root.style.setProperty('--ax', x + 'px'); root.style.setProperty('--ay', y + 'px'); }
  root.dataset.accent = name;
  try { localStorage.setItem('accent', name); } catch (e) {}
  root.classList.remove('accent-swap'); void root.offsetWidth; root.classList.add('accent-swap');
  setTimeout(() => root.classList.remove('accent-swap'), 750);
  document.dispatchEvent(new Event('accentchange'));
  if (window.showToast) window.showToast('THEME :: ' + ACCENTS[name]);
  if (window.sfx) window.sfx.ok();
}
const themeRGB = {};
function readTheme() {
  const cs = getComputedStyle(document.documentElement);
  ['n', 'nb', 'nl', 'nd', 'nx', 'nw', 'alert'].forEach(k => { themeRGB[k] = cs.getPropertyValue('--' + k).trim().split(/\s+/).map(Number); });
}
readTheme();
document.addEventListener('accentchange', readTheme);
const tc = (k, a = 1) => `rgba(${themeRGB[k].join(',')},${a})`;

const tcw = (k, t, a = 1) => `rgba(${themeRGB[k].map(v => Math.round(v + (255 - v) * t)).join(',')},${a})`;

    (function() {
      const FORM_URL = 'https://formsubmit.co/ajax/d0d560f115b89394a1279fc7f02184f4';
      const form = document.getElementById('contact-form');
      const status = document.getElementById('form-status');
      const btn = document.getElementById('form-submit-btn');
      function handleSubmit(e) {
        e.preventDefault(); e.stopPropagation();
        btn.disabled = true; btn.textContent = '[ TRANSMITTING... ]';
        status.style.color = 'var(--neon)'; status.textContent = '> sending...'; status.classList.remove('hidden');
        fetch(FORM_URL, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(res => {
          if (!res.ok) throw new Error();
          status.style.color = 'var(--neon)'; status.textContent = '[OK] :: Transmission received.';
          form.reset(); btn.textContent = '[ SENT ✓ ]';
          setTimeout(() => { btn.disabled = false; btn.textContent = '[ SEND_TRANSMISSION ]'; status.textContent = ''; }, 4000);
        })
        .catch(() => {
          status.style.color = '#ff4444'; status.textContent = '[ERR] :: Transmission failed. Try again.';
          btn.disabled = false; btn.textContent = '[ SEND_TRANSMISSION ]';
        });
        return false;
      }
      form.addEventListener('submit', handleSubmit);
    })();

    const roles = ['SOC Analyst','Cybersecurity Enthusiast','Threat Hunter','Scripting Enthusiast'];
    let rIdx = 0, cIdx = 0, deleting = false;
    const twEl = document.getElementById('typewriter');
    function typeWriter() {
      const current = roles[rIdx];
      if (!deleting) {
        twEl.textContent = current.substring(0, cIdx + 1); cIdx++;
        if (cIdx === current.length) { deleting = true; setTimeout(typeWriter, 1800); return; }
      } else {
        twEl.textContent = current.substring(0, cIdx - 1); cIdx--;
        if (cIdx === 0) { deleting = false; rIdx = (rIdx + 1) % roles.length; }
      }
      setTimeout(typeWriter, deleting ? 55 : 90);
    }
    typeWriter();

    const revealEls = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObserver.unobserve(e.target); } });
    }, { threshold: 0.1 });
    revealEls.forEach(el => revealObserver.observe(el));

    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('active'));
          const active = document.querySelector(`.nav-link[href="#${e.target.id}"]`);
          if (active) active.classList.add('active');
        }
      });
    }, { threshold: 0.4 });
    sections.forEach(s => navObserver.observe(s));

    const navMobile = document.getElementById('nav-mobile');
    const mobileMenu = document.getElementById('mobile-menu');
    navMobile.addEventListener('click', () => { navMobile.classList.toggle('open'); mobileMenu.classList.toggle('hidden'); });
    mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { navMobile.classList.remove('open'); mobileMenu.classList.add('hidden'); }));

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function makeLoop(target, fps, draw) {
      let onScreen = false, raf = 0, last = 0;
      const interval = 1000 / fps;
      function frame(t) {
        raf = requestAnimationFrame(frame);
        if (t - last < interval) return;
        last = t; draw();
      }
      function update() {
        const shouldRun = onScreen && !document.hidden && !document.body.classList.contains('light-mode') && !reduceMotion;
        if (shouldRun && !raf) raf = requestAnimationFrame(frame);
        else if (!shouldRun && raf) { cancelAnimationFrame(raf); raf = 0; }
      }
      new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); }).observe(target);
      document.addEventListener('visibilitychange', update);
      return update;
    }
    function debounce(fn, ms) { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; }
    const loopUpdaters = [];

    (function() {
      const canvas = document.getElementById('matrix-canvas');
      const ctx = canvas.getContext('2d', { alpha: true });
      const skillsSection = document.getElementById('skills');
      const chars = 'アイウエオカキクケコサシスセソ0123456789ABCDEF<>{}|/\\';
      const fontSize = 13;
      let drops = [];
      function resizeCanvas() {
        canvas.width = skillsSection.offsetWidth; canvas.height = skillsSection.offsetHeight;
        const cols = Math.floor(canvas.width / fontSize);
        while (drops.length < cols) drops.push(Math.random() * -40);
        drops.length = cols;
      }
      resizeCanvas(); window.addEventListener('resize', debounce(resizeCanvas, 200));
      function drawMatrix() {
        ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = tc('n'); ctx.font = fontSize + 'px "JetBrains Mono", monospace';
        for (let i = 0; i < drops.length; i++) {
          ctx.fillText(chars[(Math.random() * chars.length) | 0], i * fontSize, drops[i] * fontSize);
          if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        }
      }
      loopUpdaters.push(makeLoop(skillsSection, 16, drawMatrix));
    })();

    const console_ = document.getElementById('secret-console');
    const consoleOutput = document.getElementById('console-output');
    const consoleClose  = document.getElementById('console-close');
    const consoleMax    = document.getElementById('console-max');
    const consoleCmdInput = document.getElementById('console-cmd');
    const consoleLaunch = document.getElementById('console-launch');
    let consoleOpen = false, booted = false, busy = false;
    const hist = []; let hIdx = 0;
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    function appendLog(text, cls = '', html = false) {
      const span = document.createElement('span');
      span.className = `log-line ${cls}`;
      if (html) span.innerHTML = text; else span.textContent = text;
      if (window.sfx) { if (/log-err/.test(cls)) sfx.err(); else if (/log-big/.test(cls)) sfx.grant(); }
      consoleOutput.appendChild(span); consoleOutput.scrollTop = consoleOutput.scrollHeight;
      return span;
    }
    async function out(lines, gap = 45) {
      for (const l of lines) {
        if (typeof l === 'string') appendLog(l); else appendLog(l.t, l.c || '', !!l.h);
        await sleep(gap);
      }
    }
    async function bar(label, ms = 900, cls = 'log-sys') {
      const line = appendLog('', cls), W = 20;
      for (let i = 0; i <= W; i++) {
        line.textContent = `${label} [${'#'.repeat(i)}${'.'.repeat(W - i)}] ${Math.round((i / W) * 100)}%`;
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
        await sleep(ms / W);
      }
    }
    function shake(el = console_) { el.classList.remove('c-shake'); void el.offsetWidth; el.classList.add('c-shake'); }
    function pulse(x, y) {
      const o = { bubbles: true, clientX: x, clientY: y };
      document.body.dispatchEvent(new PointerEvent('pointerdown', o));
      document.body.dispatchEvent(new PointerEvent('pointerup', o));
    }
    const txt = el => el ? (el.dataset.final || el.textContent).trim() : '';
    const projects = () => [...document.querySelectorAll('.project-card')].map(a => ({ name: txt(a.querySelector('h3')), url: a.href, sub: txt(a.querySelector('.space-y-1\\.5 > p')) }));
    const skills = () => [...document.querySelectorAll('.skill-cat')].map(c => ({ name: txt(c.querySelector('h3')), tags: [...c.querySelectorAll('.skill-tag')].map(t => t.textContent.trim()) }));
    const pad = (t, n) => (t + ' '.repeat(n)).slice(0, n);
    const clean = el => el.textContent.replace(/\s+/g, ' ').trim();
    const fileCard = name => document.querySelector(`.bento-card[data-file="${name}"]`);
    function pingCard(name) {
      const c = fileCard(name); if (!c) return;
      c.classList.remove('file-open'); void c.offsetWidth; c.classList.add('file-open');
      setTimeout(() => c.classList.remove('file-open'), 2500);
    }
    async function typeOut(text, cls = '', speed = 9) {
      const line = appendLog('', cls);
      if (reduceMotion) { line.textContent = text; return line; }
      for (let i = 2; i < text.length; i += 2) {
        line.textContent = text.slice(0, i) + '▌';
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
        await sleep(speed);
      }
      line.textContent = text; consoleOutput.scrollTop = consoleOutput.scrollHeight;
      return line;
    }
    const stamp = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`; };
    const FILES = {
      'bio.md': async () => {
        const c = fileCard('bio.md'); pingCard('bio.md');
        const paras = [...c.querySelectorAll('p:not(.card-label)')];
        await out([{ t: '──── bio.md ─────────────── markdown ────', c: 'log-dim' }]);
        await out([{ t: '# ' + txt(c.querySelector('.card-title')), c: 'log-md-h' }]);
        for (const p of paras) { appendLog(''); await typeOut(clean(p)); }
        await out([{ t: `──── EOF · ${paras.length} paragraphs · ${paras.reduce((n, p) => n + clean(p).split(' ').length, 0)} words ────`, c: 'log-dim' }]);
      },
      'education.log': async () => {
        const c = fileCard('education.log'); pingCard('education.log');
        const [deg, prog, inst] = [...c.querySelectorAll('p:not(.card-label)')].map(clean);
        const status = clean(c.querySelector('.ping-dot + span'));
        await out([{ t: '──── education.log ─────────── live ────', c: 'log-dim' }]);
        const rows = [['INFO', 'degree     ', deg, ''], ['INFO', 'program    ', prog, ''], ['INFO', 'institution', inst, ''], ['STAT', 'status     ', status, 'log-warn']];
        for (const [lvl, k, v, cls] of rows) {
          await out([{ t: `<span class="log-dim">[${stamp()}]</span> <span class="log-key">${lvl}</span>  ${k} = <span class="${cls}">"${esc(v)}"</span>`, h: true }], 280);
        }
        const sp = appendLog('', 'log-sys'), fr = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
        for (let i = 0; i < 26 && !reduceMotion; i++) { sp.textContent = `${fr[i % fr.length]} streaming... next entry pending`; await sleep(70); }
        sp.textContent = `● stream open :: ${status.toLowerCase()}`;
      },
      'mission.exe': async () => {
        const c = fileCard('mission.exe'); pingCard('mission.exe');
        const [brief, target] = [...c.querySelectorAll('p:not(.card-label)')].map(clean);
        await out([{ t: '[EXEC] :: ./mission.exe --clearance=guest', c: 'log-dim' }]);
        await bar('[EXEC] :: Decrypting briefing', 900, 'log-warn');
        await out([{ t: 'MISSION BRIEFING', c: 'log-big' }]);
        const objectives = brief.split(/(?<=\.)\s+/).filter(Boolean);
        for (const [i, o] of objectives.entries()) await out([{ t: `<span class="log-key">[OBJ-${String(i + 1).padStart(2, '0')}]</span> ${esc(o)}`, h: true }], 380);
        if (target) await typeOut(target, 'log-warn', 14);
        for (let i = 0; i < 3; i++) { pulse(innerWidth * (.25 + Math.random() * .5), innerHeight * (.25 + Math.random() * .5)); await sleep(220); }
        await out([{ t: '[STATUS] :: Mission in progress. Check back for updates.', c: 'log-sys' }]);
        if (window.showToast) window.showToast('MISSION ACCEPTED');
      },
    };

    function matrixRain(ms = 7000) {
      return new Promise(res => {
        const c = document.createElement('canvas'); c.id = 'matrix-overlay'; c.title = 'Click or press a key to exit';
        document.body.appendChild(c);
        const x = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
        const fs = 16, cols = Math.ceil(c.width / fs), d = Array.from({ length: cols }, () => Math.random() * -60);
        const ch = 'アイウエオカキクケコサシスセソ0123456789ABCDEF<>/{}';
        let raf = 0, start = performance.now(), last = 0, done = false;
        function f(t) {
          raf = requestAnimationFrame(f);
          if (t - last < 33) return; last = t;
          x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 0, c.width, c.height);
          x.font = fs + 'px "JetBrains Mono", monospace';
          for (let i = 0; i < cols; i++) {
            x.fillStyle = Math.random() > .96 ? tc('nw') : (i % 3 ? tc('nb') : tc('n'));
            x.fillText(ch[(Math.random() * ch.length) | 0], i * fs, d[i] * fs);
            if (d[i] * fs > c.height && Math.random() > .975) d[i] = 0;
            d[i]++;
          }
          if (t - start > ms) end();
        }
        function end() {
          if (done) return; done = true;
          cancelAnimationFrame(raf); document.removeEventListener('keydown', end);
          c.style.opacity = '0'; setTimeout(() => { c.remove(); res(); }, 500);
        }
        c.addEventListener('click', end);
        setTimeout(() => document.addEventListener('keydown', end), 300);
        raf = requestAnimationFrame(f);
      });
    }

    const FORTUNES = [
      'Use a password manager. Your memory is not a vault.',
      'Turn on MFA everywhere it is offered.',
      'If an email is urgent and asks for a password, it is phishing until proven otherwise.',
      'Patch Tuesday is not a suggestion.',
      'Logs you never read are logs that never helped you.',
      'Least privilege: give access like it costs you money.',
      'Back up, then test the restore. A backup you never restored is a guess.',
      'There is no cloud. It is just someone else\'s computer.',
    ];

    const commands = {
      help: { d: 'list the commands', f: async () => {
        await out([{ t: 'Available commands:', c: 'log-sys' }]);
        await out(Object.entries(commands).filter(([, v]) => v.d).map(([k, v]) => ({ t: `  <span class="log-key">${pad(k, 10)}</span><span class="log-dim">${esc(v.d)}</span>`, h: true })), 18);
        await out([{ t: 'Tips: ↑/↓ for history · Tab to complete · drag the title bar to move me', c: 'log-warn' }]);
      } },
      whoami: { d: 'who are you?', f: () => out(['guest@deekshant — unauthorized read-only access', { t: '[INFO] You are not Deekshant. Yet.', c: 'log-warn' }]) },
      about: { d: 'about Deekshant', f: () => out([
        { t: 'Deekshant Prabin Dahal — SOC Analyst', c: 'log-sys' },
        txt(document.querySelector('#about .bento-card p.text-gray-400')),
        { t: 'Type "goto about" to jump there.', c: 'log-dim' }]) },
      skills: { d: 'show the skill matrix', f: async () => {
        for (const g of skills()) await out([{ t: `<span class="log-key">▸ ${esc(g.name)}</span> <span class="log-dim">${esc(g.tags.join(' · '))}</span>`, h: true }], 70);
      } },
      projects: { d: 'list projects (then: open <n>)', f: async () => {
        const ps = projects();
        await out(ps.map((p, i) => ({ t: `<span class="log-key">[${i + 1}]</span> <a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.name)}</a> <span class="log-dim">${esc(p.sub)}</span>`, h: true })), 70);
        await out([{ t: `Type "open 1" … "open ${ps.length}" to view one on GitHub.`, c: 'log-dim' }]);
      } },
      open: { d: 'open project <n> on GitHub, or a file', f: async (args) => {
        if (FILES[(args[0] || '').toLowerCase()]) return FILES[args[0].toLowerCase()]();
        const ps = projects(), n = parseInt(args[0], 10);
        if (!n || !ps[n - 1]) return out([{ t: `usage: open <1-${ps.length}>`, c: 'log-err' }]);
        await bar(`Connecting to ${ps[n - 1].name}`, 500);
        window.open(ps[n - 1].url, '_blank', 'noopener');
      } },
      goto: { d: 'jump to a section: home, about, skills, projects, contact', f: async (args) => {
        const id = (args[0] || '').toLowerCase(), el = document.getElementById(id);
        if (!el || el.tagName !== 'SECTION') return out([{ t: 'usage: goto home | about | skills | projects | writeups | contact', c: 'log-err' }]);
        await out([{ t: `cd /${id}`, c: 'log-sys' }]); el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      } },
      resume: { d: 'download the résumé (PDF)', f: async () => {
        await bar('Fetching resume.pdf', 900);
        const src = document.querySelector('a[href$=".pdf"][download]');
        const a = document.createElement('a'); a.href = src.getAttribute('href'); a.download = src.getAttribute('download');
        document.body.appendChild(a); a.click(); a.remove();
        await out([{ t: '[OK] :: Download started.', c: 'log-sys' }]);
      } },
      contact: { d: 'ways to reach Deekshant', f: () => out([...document.querySelectorAll('#contact .social-cmd')].map(a => ({ t: `<span class="log-key">${esc(txt(a.querySelector('.cmd-text')))}</span>  <a href="${esc(a.href)}" target="_blank" rel="noopener noreferrer">${esc(txt(a.querySelector('.cmd-url')))}</a>`, h: true })), 60) },
      scan: { d: 'nmap the portfolio', f: async () => {
        await out(['Starting Nmap 7.94 ( https://nmap.org ) against deekshant.portfolio', 'Initiating SYN Stealth Scan...']);
        for (let i = 0; i < 4; i++) { pulse(innerWidth * (.2 + Math.random() * .6), innerHeight * (.2 + Math.random() * .6)); await sleep(260); }
        await out([
          { t: 'PORT      STATE  SERVICE     HINT', c: 'log-sys' },
          '22/tcp    open   about       type: about',
          '80/tcp    open   projects    type: projects',
          '443/tcp   open   skills      type: skills',
          '8080/tcp  open   resume      type: resume',
          '31337/tcp open   ???         type: hack',
          { t: 'Nmap done: 1 IP address (1 host up) scanned in 1.37 seconds', c: 'log-dim' }], 120);
      } },
      hack: { d: 'definitely legal hacking', f: async () => {
        await out([{ t: '[*] Target acquired: deekshant-portfolio', c: 'log-warn' }]);
        await bar('[*] Bypassing firewall    ', 700, 'log-warn');
        await bar('[*] Cracking hashes       ', 1000, 'log-warn');
        await bar('[*] Escalating privileges ', 700, 'log-warn');
        document.body.classList.add('access-flash'); setTimeout(() => document.body.classList.remove('access-flash'), 1000);
        await out([{ t: 'ACCESS GRANTED', c: 'log-big' }]);
        await sleep(500);
        await out([{ t: '...just kidding. This portfolio is read-only.', c: 'log-dim' }, { t: 'Want real access? Type "contact" and hire Deekshant.', c: 'log-sys' }]);
      } },
      matrix: { d: 'follow the white rabbit', f: async () => {
        if (reduceMotion) return out([{ t: 'matrix: disabled (reduced motion is on)', c: 'log-warn' }]);
        await out(['Wake up, guest...']); await sleep(500);
        await matrixRain(7000);
        await out([{ t: 'Knock, knock. You are back.', c: 'log-sys' }]);
      } },
      ping: { d: 'ping deekshant', f: async () => {
        await out(['PING deekshant.portfolio (127.0.0.1): 56 data bytes']);
        for (let i = 0; i < 4; i++) { await sleep(420); appendLog(`64 bytes from 127.0.0.1: icmp_seq=${i} ttl=64 time=${(Math.random() * 20 + 4).toFixed(1)} ms`); }
        await out([{ t: '--- 4 packets transmitted, 4 received, 0% packet loss ---', c: 'log-sys' }]);
      } },
      sudo: { d: 'try your luck', f: async () => {
        shake(); await out([{ t: 'guest is not in the sudoers file. This incident will be reported.', c: 'log-err' }]);
      } },
      theme: { d: 'theme | theme green, amber, cyan, red', f: async (args) => {
        const a = (args[0] || '').toLowerCase();
        if (ACCENTS[a]) { setAccent(a); return out([{ t: `Accent set to ${ACCENTS[a]}.`, c: 'log-sys' }]); }
        if (a && a !== 'light' && a !== 'dark') return out([{ t: 'usage: theme | theme light | theme dark | theme green | amber | cyan | red', c: 'log-err' }]);
        const isLight = document.body.classList.contains('light-mode');
        if (!a || (a === 'light') !== isLight) document.getElementById('theme-toggle').click();
        await out([{ t: `Theme set to ${document.body.classList.contains('light-mode') ? 'light' : 'dark'}.`, c: 'log-sys' }]);
      } },
      blog: { d: 'read the latest write-up', f: async () => {
        const a = document.querySelector('#writeups .writeup-card');
        await out([{ t: `<span class="log-key">▸</span> <a href="${esc(a.href)}" target="_blank" rel="noopener noreferrer">${esc(txt(a.querySelector('h3')))}</a>`, h: true }, { t: 'Type "goto writeups" to see it on the page.', c: 'log-dim' }]);
      } },
      sound: { d: 'sound effects: sound on | sound off', f: async (args) => {
        const v = (args[0] || '').toLowerCase();
        if (v === 'on' || v === 'off') window.sfx.set(v === 'on'); else window.sfx.set(!window.sfx.on);
        await out([{ t: `Sound ${window.sfx.on ? 'on 🔊' : 'off 🔇'}`, c: 'log-sys' }]);
      } },
      submit: { f: async (args) => {
        if ((args[0] || '') === 'flag{v13w_s0urc3_1s_r3c0n_101}') {
          await out([{ t: 'FLAG ACCEPTED', c: 'log-big' }, { t: 'You read the source. That is exactly the habit a SOC analyst needs. Respect.', c: 'log-sys' }]);
        } else await out([{ t: 'Invalid flag. Hint: recon starts with reading what is in front of you.', c: 'log-err' }]);
      } },
      fortune: { d: 'a security tip', f: () => out([{ t: '🔐 ' + FORTUNES[(Math.random() * FORTUNES.length) | 0], c: 'log-warn' }]) },
      coffee: { d: 'refuel the analyst', f: () => out([{ t: '      ( (\n       ) )\n    ........\n    |      |]\n    \\      /\n     `----\'\n  Brewing... analyst refuelled ☕', c: 'log-pre' }]) },
      'bio.md': { d: 'who is Deekshant (markdown)', f: () => FILES['bio.md']() },
      'education.log': { d: 'tail the education log', f: () => FILES['education.log']() },
      'mission.exe': { d: 'run the current mission', f: () => FILES['mission.exe']() },
      ls: { d: 'list files', f: () => out([{ t: '<span class="log-key">bio.md  education.log  mission.exe</span>  about.txt  skills.db  projects/  resume.pdf  .secret', h: true }]) },
      tail: { f: async (args) => {
        const f = (args.filter(a => a !== '-f')[0] || '').toLowerCase();
        if (f === 'education.log') return FILES['education.log']();
        return out([{ t: `tail: ${f || '(nothing)'}: try "tail -f education.log"`, c: 'log-err' }]);
      } },
      cat: { d: 'read a file', f: async (args) => {
        const f = (args[0] || '').toLowerCase();
        if (f === 'mission.exe') return out([{ t: 'cat: mission.exe: binary file. Run it instead: ./mission.exe', c: 'log-warn' }]);
        if (FILES[f]) return FILES[f]();
        if (f === 'about.txt') return commands.about.f();
        if (f === 'skills.db') return commands.skills.f();
        if (f === 'resume.pdf') return out([{ t: 'Binary file. Try "resume" to download it.', c: 'log-warn' }]);
        if (f === '.secret') return out([{ t: 'The real secret: try "hack", "matrix" or "rm -rf /".', c: 'log-sys' }]);
        return out([{ t: `cat: ${f || '(nothing)'}: No such file or directory`, c: 'log-err' }]);
      } },
      pwd: { f: () => out(['/home/deekshant/portfolio']) },
      date: { d: 'the current date', f: () => out([new Date().toString()]) },
      history: { d: 'what you typed', f: () => out(hist.length ? hist.map((h, i) => `  ${i + 1}  ${h}`) : ['(empty)'], 20) },
      clear: { d: 'clear the screen', f: () => { consoleOutput.innerHTML = ''; } },
      exit: { d: 'close the console', f: async () => { await out([{ t: '[SYS] :: Closing channel...', c: 'log-sys' }]); setTimeout(closeConsole, 300); } },
    };

    async function boot() {
      if (booted) { await out([{ t: 'Welcome back, guest.', c: 'log-sys' }]); return; }
      booted = true;
      await out([{ t: ' ____  ____  ____\n|  _ \\|  _ \\|  _ \\\n| | | | |_) | | | |\n| |_| |  __/| |_| |\n|____/|_|   |____/', c: 'log-pre' }], 120);
      await bar('[SYS] :: Loading shell', 600);
      await out([
        { t: '[NET] :: Scanning for threats... CLEAR', c: 'log-sys' },
        { t: '[AUTH] :: User: guest | Access: READ-ONLY', c: 'log-warn' },
        { t: '[TIP] :: Type "help". Or try "cat bio.md", "./mission.exe", "hack".', c: 'log-warn' }], 160);
    }
    async function openConsole() {
      consoleOpen = true; console_.classList.add('open'); document.body.classList.add('console-open');
      busy = true; consoleCmdInput.focus(); await boot(); busy = false; consoleCmdInput.focus();
    }
    function closeConsole() { consoleOpen = false; console_.classList.remove('open', 'max'); document.body.classList.remove('console-open'); }

    function suggest(cmd) {
      const names = Object.keys(commands);
      const score = n => { let s = 0; for (let i = 0; i < Math.min(n.length, cmd.length); i++) if (n[i] === cmd[i]) s++; return s - Math.abs(n.length - cmd.length) * .3; };
      const best = names.sort((a, b) => score(b) - score(a))[0];
      return score(best) >= 1.5 ? best : null;
    }
    async function run(raw) {
      const line = raw.trim(); if (!line) return;
      hist.push(line); hIdx = hist.length;
      appendLog('$ ' + line, 'log-sys');
      const [cmd, ...args] = line.split(/\s+/);
      const key = cmd.toLowerCase().replace(/^\.\//, '');
      busy = true;
      try {
        if (/^rm\s+-rf/.test(line)) {
          document.body.classList.add('page-glitch'); shake();
          setTimeout(() => document.body.classList.remove('page-glitch'), 1100);
          await sleep(1100);
          await out([{ t: 'rm: cannot remove "/": Permission denied (nice try 😏)', c: 'log-err' }]);
        } else if (key === 'sudo' && args.length) {
          await commands.sudo.f();
        } else if (commands[key]) {
          await commands[key].f(args);
        } else {
          const s = suggest(key);
          await out([{ t: `bash: ${cmd}: command not found${s ? ` — did you mean "${s}"?` : ''}`, c: 'log-err' }]);
        }
      } finally { busy = false; consoleCmdInput.focus(); }
    }

    document.addEventListener('keydown', e => {
      if (document.getElementById('matrix-overlay')) return;
      if (e.key === 'Escape' && consoleOpen) { closeConsole(); return; }
      if (e.key !== '`') return;
      const el = document.activeElement;
      const typing = el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') && el !== consoleCmdInput;
      if (typing || document.getElementById('matrix-overlay')) return;
      e.preventDefault(); consoleOpen ? closeConsole() : openConsole();
    });
    consoleClose.addEventListener('click', closeConsole);
    consoleMax.addEventListener('click', () => { console_.classList.toggle('max'); consoleOutput.scrollTop = consoleOutput.scrollHeight; });
    consoleLaunch.addEventListener('click', openConsole);
    document.querySelectorAll('.bento-card[data-file] .card-label').forEach(label => {
      const name = label.closest('[data-file]').dataset.file;
      label.setAttribute('role', 'button'); label.tabIndex = 0;
      label.title = `Open ${name} in the console`;
      const go = async () => {
        if (busy) return;
        if (!consoleOpen) await openConsole();
        run(name === 'mission.exe' ? './mission.exe' : 'cat ' + name);
      };
      label.addEventListener('click', go);
      label.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    consoleCmdInput.addEventListener('keydown', e => {
      if (window.sfx && e.key.length === 1) sfx.key();
      if (e.key === 'Enter') {
        e.preventDefault();
        if (busy) return;
        const v = consoleCmdInput.value; consoleCmdInput.value = ''; run(v);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault(); if (hIdx > 0) consoleCmdInput.value = hist[--hIdx];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault(); hIdx = Math.min(hist.length, hIdx + 1); consoleCmdInput.value = hist[hIdx] || '';
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const v = consoleCmdInput.value.toLowerCase(); if (!v) return;
        if (v.includes(' ')) {
          const head = v.slice(0, v.lastIndexOf(' ') + 1), part = v.slice(head.length);
          const m = ['bio.md', 'education.log', 'mission.exe', 'about.txt', 'skills.db', 'resume.pdf', '.secret'].filter(f => f.startsWith(part));
          if (m.length === 1) consoleCmdInput.value = head + m[0];
          else if (m.length > 1) appendLog(m.join('  '), 'log-dim');
          return;
        }
        const m = Object.keys(commands).filter(k => k.startsWith(v.replace(/^\.\//, '')));
        if (m.length === 1) consoleCmdInput.value = (v.startsWith('./') ? './' : '') + m[0] + ' ';
        else if (m.length > 1) appendLog(m.join('  '), 'log-dim');
      }
    });

    (function () {
      const bar = document.getElementById('console-titlebar');
      let sx = 0, sy = 0, ox = 0, oy = 0, drag = false;
      bar.addEventListener('pointerdown', e => {
        if (e.target.closest('button')) return;
        const r = console_.getBoundingClientRect();
        drag = true; sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
        bar.setPointerCapture(e.pointerId);
      });
      bar.addEventListener('pointermove', e => {
        if (!drag) return;
        const x = Math.min(Math.max(0, ox + e.clientX - sx), innerWidth - 120), y = Math.min(Math.max(0, oy + e.clientY - sy), innerHeight - 40);
        Object.assign(console_.style, { left: x + 'px', top: y + 'px', right: 'auto', bottom: 'auto' });
      });
      bar.addEventListener('pointerup', () => { drag = false; });
    })();

    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.addEventListener('click', () => {
      const isLight = document.body.classList.toggle('light-mode');
      try { localStorage.setItem('theme', isLight ? 'light' : 'dark'); } catch (e) {}
      loopUpdaters.forEach(fn => fn());
    });

    (function() {
      const hc = document.getElementById('hero-matrix');
      const hx = hc.getContext('2d');
      const CHARS = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ0123456789ABCDEF<>{}[]|/\\';
      const FS = 14;
      const COLORS = ['n', 'nb', 'nx', 'nb', 'nd'];
      const HEAD_FONT = `bold ${FS}px "JetBrains Mono", monospace`, TAIL_FONT = `${FS}px "JetBrains Mono", monospace`;
      let cols = 0, drops = [], colColors = [], speeds = [];
      const heroEl = document.getElementById('home');
      const hm = { x: -999, on: false };
      heroEl.addEventListener('pointermove', e => { const r = heroEl.getBoundingClientRect(); hm.x = e.clientX - r.left; hm.on = true; });
      heroEl.addEventListener('pointerleave', () => { hm.on = false; });
      heroEl.addEventListener('pointerdown', e => {
        const r = heroEl.getBoundingClientRect(), cx = e.clientX - r.left, cy = e.clientY - r.top;
        for (let i = 0; i < cols; i++) if (Math.abs(i * FS - cx) < 110 && Math.random() > 0.35) drops[i] = cy / FS - Math.random() * 3;
      });
      const rc = () => CHARS[(Math.random() * CHARS.length) | 0];
      function resize() {
        hc.width = hc.offsetWidth; hc.height = hc.offsetHeight;
        cols = Math.floor(hc.width / FS);
        drops = Array.from({ length: cols }, () => Math.random() * -50);
        colColors = Array.from({ length: cols }, () => COLORS[(Math.random() * COLORS.length) | 0]);
        speeds = Array.from({ length: cols }, () => 0.3 + Math.random() * 0.7);
      }
      resize(); window.addEventListener('resize', debounce(resize, 200));
      function drawHeroMatrix() {
        hx.globalAlpha = 1;
        hx.fillStyle = 'rgba(0,0,0,0.12)'; hx.fillRect(0, 0, hc.width, hc.height);

        hx.font = TAIL_FONT; hx.globalAlpha = 0.45;
        for (let i = 0; i < cols; i++) { hx.fillStyle = tc(colColors[i]); hx.fillText(rc(), i * FS, drops[i] * FS + FS); }

        hx.font = HEAD_FONT; hx.globalAlpha = 1;
        for (let i = 0; i < cols; i++) {
          const y = drops[i] * FS;
          const near = hm.on ? Math.max(0, 1 - Math.abs(i * FS - hm.x) / 100) : 0;
          hx.fillStyle = near > 0 ? tcw('nl', near * 0.75, 0.6 + near * 0.4) : tc('nl', 0.6);
          hx.fillText(rc(), i * FS, y);
          if (y > hc.height && Math.random() > 0.97) { drops[i] = 0; colColors[i] = COLORS[(Math.random() * COLORS.length) | 0]; }
          drops[i] += speeds[i] * (0.85 + near * 1.8);
        }
      }
      loopUpdaters.push(makeLoop(document.getElementById('home'), 30, drawHeroMatrix));
    })();

    const yr = document.getElementById('year'); if (yr) yr.textContent = new Date().getFullYear();

  (function () {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    document.querySelectorAll('.hero-content > :not(.absolute)').forEach((el, i) => el.style.setProperty('--i', i));
    document.querySelectorAll('.hero-content .btn-terminal').forEach((el, i) => el.style.setProperty('--b', i));
    document.querySelectorAll('.reveal.stagger').forEach(g => [...g.children].forEach((c, i) => {
      c.style.setProperty('--i', i);
      c.querySelectorAll('.skill-tag').forEach((t, j) => { t.style.setProperty('--i', i); t.style.setProperty('--j', j); });
    }));
    document.querySelectorAll('#mobile-menu .nav-link').forEach((el, i) => el.style.setProperty('--i', i));

    const glyphs = '01<>/\\{}[]#$%&*アイウエオ';
    function scramble(el) {
      const final = el.dataset.final || el.textContent;
      el.dataset.final = final;
      if (reduce) return;
      let frame = 0; const total = 22;
      el.setAttribute('aria-label', final);
      const tick = () => {
        const done = Math.floor((frame / total) * final.length);
        el.textContent = final.split('').map((ch, k) => k < done || ch === ' ' ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join('');
        if (frame++ < total) requestAnimationFrame(() => setTimeout(tick, 28)); else el.textContent = final;
      };
      tick();
    }
    const titleObs = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { scramble(e.target); titleObs.unobserve(e.target); }
    }), { threshold: 0.6 });
    document.querySelectorAll('.section-title').forEach(t => titleObs.observe(t));

    const bar = document.getElementById('scroll-progress');
    const nav = document.getElementById('navbar');
    const toTop = document.getElementById('to-top');
    const ring = toTop.querySelector('circle');
    const hero = document.querySelector('.hero-content');
    const menu = document.getElementById('mobile-menu');
    let lastY = window.scrollY, ticking = false;
    function onScroll() {
      const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? y / max : 0;
      bar.style.transform = `scaleX(${p})`;
      ring.style.strokeDashoffset = 138.2 * (1 - p);
      toTop.classList.toggle('show', y > innerHeight * 0.6);
      nav.classList.toggle('is-scrolled', y > 20);
      const menuOpen = !menu.classList.contains('hidden');
      nav.classList.toggle('is-hidden', !menuOpen && y > lastY && y > innerHeight * 0.8);
      lastY = y;
      if (!reduce && y < innerHeight * 1.2) {
        hero.style.setProperty('--hy', (y * 0.35).toFixed(1) + 'px');
        hero.style.setProperty('--ho', Math.max(0, 1 - y / (innerHeight * 0.75)).toFixed(3));
      }
      ticking = false;
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

    document.querySelectorAll('.btn-terminal, .resume-btn').forEach(btn => {
      btn.addEventListener('pointerdown', e => {
        if (reduce) return;
        const r = btn.getBoundingClientRect(), d = Math.max(r.width, r.height);
        const s = document.createElement('span');
        s.className = 'ripple';
        s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
        btn.appendChild(s);
        s.addEventListener('animationend', () => s.remove());
      });
    });

    const randText = t => t.split('').map(ch => ch === ' ' ? ' ' : glyphs[(Math.random() * glyphs.length) | 0]).join('');
    function decodeLater(el, delay) {
      const final = el.dataset.final || el.textContent.trim();
      el.dataset.final = final; el.setAttribute('aria-label', final);
      el.textContent = randText(final);
      setTimeout(() => {
        let frame = 0; const total = 20;
        const tick = () => {
          const done = Math.floor((frame / total) * final.length);
          el.textContent = final.split('').map((ch, k) => k < done || ch === ' ' ? ch : glyphs[(Math.random() * glyphs.length) | 0]).join('');
          if (frame++ < total) setTimeout(tick, 30); else el.textContent = final;
        };
        tick();
      }, delay);
    }
    function typeLater(el, delay, speed = 22) {
      const final = el.dataset.final || el.textContent.trim();
      el.dataset.final = final; el.setAttribute('aria-label', final);
      el.textContent = ''; el.classList.add('typing');
      setTimeout(() => {
        let n = 0;
        const tick = () => {
          el.textContent = final.slice(0, ++n);
          if (n < final.length) setTimeout(tick, speed); else setTimeout(() => el.classList.remove('typing'), 400);
        };
        tick();
      }, delay);
    }
    const DECODE = '.card-title, .skill-cat-head h3, .project-card h3';
    const TYPE = '.card-label, .project-card .space-y-1\\.5 > p:first-child, .terminal-body > p:first-child, .skill-cat-head .cat-count';
    function animateBox(box, base) {
      if (reduce) { box.classList.add('traced'); return; }
      if (!box.querySelector(':scope > .trace')) { const t = document.createElement('span'); t.className = 'trace'; t.setAttribute('aria-hidden', 'true'); box.prepend(t); }
      box.style.setProperty('--td', base + 'ms');
      box.querySelectorAll(DECODE).forEach(el => decodeLater(el, base + 250));
      box.querySelectorAll(TYPE).forEach(el => typeLater(el, base + 150));
      box.querySelectorAll('.social-cmd, .terminal-line').forEach((r, i) => r.style.setProperty('--r', i));
      requestAnimationFrame(() => box.classList.add('traced'));
    }

    const gridObs = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      [...e.target.children].forEach((box, i) => animateBox(box, i * 95 + 200));
      gridObs.unobserve(e.target);
    }), { threshold: 0.1 });
    document.querySelectorAll('.reveal.stagger').forEach(g => gridObs.observe(g));

    const boxObs = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      animateBox(e.target, 250); boxObs.unobserve(e.target);
    }), { threshold: 0.2 });
    document.querySelectorAll('.terminal-window').forEach(w => boxObs.observe(w));

    const headObs = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      if (!reduce) typeLater(e.target, 0, 30);
      headObs.unobserve(e.target);
    }), { threshold: 0.8 });
    document.querySelectorAll('.section-header').forEach(h => headObs.observe(h));

    if (!finePointer || reduce) return;

    document.querySelectorAll('.btn-terminal, .resume-btn, #to-top').forEach(btn => {
      if (btn.closest('.hover-overlay')) return;
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22, y = (e.clientY - r.top - r.height / 2) * 0.3;
        btn.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
    });

    document.querySelectorAll('.project-card, .bento-card, .skill-cat, .terminal-window').forEach(card => {
      card.classList.add('spot');
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      card.addEventListener('pointerleave', () => { card.style.removeProperty('--mx'); card.style.removeProperty('--my'); });
    });

    const cur = document.getElementById('cursor-ring');
    let tx = -100, ty = -100, cx = -100, cy = -100, running = false;
    function follow() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.transform = `translate(${cx}px, ${cy}px)`;
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) requestAnimationFrame(follow); else running = false;
    }
    document.addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY; cur.classList.add('on');
      cur.classList.toggle('hover', !!e.target.closest('a, button, input, textarea, .skill-tag, label'));
      if (!running) { running = true; requestAnimationFrame(follow); }
    }, { passive: true });
    document.addEventListener('pointerdown', () => cur.classList.add('down'));
    document.addEventListener('pointerup', () => cur.classList.remove('down'));
    document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('on'));
  })();

  (function () {
    const cv = document.getElementById('net-bg');
    const ctx = cv.getContext('2d');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, nodes = [], pulses = [], raf = 0, last = 0, lastScroll = window.scrollY;
    const mouse = { x: -9999, y: -9999 };
    const LINK = 130, REACH = 170;

    const mk = () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.3 + .9, glow: 0, alert: 0 });
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, (W * H) / (W < 640 ? 11000 : 14000)));
      while (nodes.length < n) nodes.push(mk());
      nodes.length = n;
      if (reduce) draw(false);
    }

    function draw(move = true) {
      const light = document.body.classList.contains('light-mode');
      const G = (light ? themeRGB.nd : themeRGB.nb).join(','), HI = themeRGB.nb.map(v => Math.min(255, v + 20)).join(','), PALE = themeRGB.nl.join(','), AL = themeRGB.alert.join(',');
      const baseA = light ? .16 : .26;
      ctx.clearRect(0, 0, W, H);

      const dy = window.scrollY - lastScroll; lastScroll = window.scrollY;

      pulses.forEach(p => { p.r += 10; }); pulses = pulses.filter(p => p.r < p.max);

      for (const n of nodes) {
        if (move) {
          n.x += n.vx; n.y += n.vy - dy * 0.12;
          const dx = n.x - mouse.x, dyM = n.y - mouse.y, d = Math.hypot(dx, dyM);
          if (d < REACH && d > 0.1) {
            const f = (1 - d / REACH) * 1.4;
            n.x += (dx / d) * f; n.y += (dyM / d) * f;
            n.glow = Math.max(n.glow, 1 - d / REACH);
          }
          for (const p of pulses) {
            if (Math.abs(Math.hypot(n.x - p.x, n.y - p.y) - p.r) < 16) n.glow = 1;
          }
          if (Math.random() < 0.0003) n.alert = 1;
          n.glow *= 0.94; n.alert *= 0.985;
          if (n.x < -20) n.x = W + 20; else if (n.x > W + 20) n.x = -20;
          if (n.y < -20) n.y = H + 20; else if (n.y > H + 20) n.y = -20;
        }
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d > LINK) continue;
          const al = (1 - d / LINK) * baseA * (1 + (a.glow + b.glow) * 1.5);
          ctx.strokeStyle = `rgba(${G},${al.toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }

      if (mouse.x > -999) {
        for (const n of nodes) {
          const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
          if (d > REACH + 40) continue;
          ctx.strokeStyle = `rgba(${light ? G : HI},${((1 - d / (REACH + 40)) * (light ? .35 : .55)).toFixed(3)})`;
          ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(n.x, n.y); ctx.stroke();
        }
      }

      for (const n of nodes) {
        const g = n.glow;
        if (n.alert > 0.05) {
          ctx.fillStyle = `rgba(${AL},${(0.35 + n.alert * 0.65).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(n.x, n.y, n.r + 1.2, 0, 6.283); ctx.fill();
          ctx.strokeStyle = `rgba(${AL},${(n.alert * 0.5).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(n.x, n.y, 4 + (1 - n.alert) * 18, 0, 6.283); ctx.stroke();
          continue;
        }
        ctx.fillStyle = `rgba(${g > .2 && !light ? PALE : G},${(light ? .35 : .45) + g * .55})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r * (1 + g * 1.2), 0, 6.283); ctx.fill();
      }

      for (const p of pulses) {
        ctx.strokeStyle = `rgba(${light ? G : HI},${((1 - p.r / p.max) * .5).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.stroke();
      }
    }

    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (t - last < 28) return;
      last = t; draw();
    }
    function run() {
      const go = !document.hidden && !reduce;
      if (go && !raf) raf = requestAnimationFrame(frame);
      else if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    }

    window.addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    window.addEventListener('pointerdown', e => {
      if (e.target.closest('input, textarea, #secret-console')) return;
      pulses.push({ x: e.clientX, y: e.clientY, r: 0, max: Math.max(W, H) * 0.45 });
    });
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(size, 150); });
    document.addEventListener('visibilitychange', run);
    document.getElementById('theme-toggle').addEventListener('click', () => { if (reduce) draw(false); });

    size(); run();
  })();

  (function () {
    const wrap = document.querySelector('.photo-frame-wrap');
    if (!wrap) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    wrap.classList.add('photo-armed');
    function scan() {
      wrap.classList.remove('photo-armed', 'photo-in');
      void wrap.offsetWidth;
      wrap.classList.add('photo-in');
    }
    new IntersectionObserver((entries, obs) => entries.forEach(e => {
      if (e.isIntersecting) { scan(); obs.disconnect(); }
    }), { threshold: 0.45 }).observe(wrap);
    wrap.addEventListener('click', scan);

    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    wrap.addEventListener('pointermove', e => {
      const r = wrap.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      wrap.classList.add('tilting');
      wrap.style.setProperty('--ry', (x * 18).toFixed(2) + 'deg');
      wrap.style.setProperty('--rx', (-y * 18).toFixed(2) + 'deg');
    });
    wrap.addEventListener('pointerleave', () => {
      wrap.classList.remove('tilting');
      wrap.style.removeProperty('--rx'); wrap.style.removeProperty('--ry');
    });
  })();

  (function () {
    const cards = [...document.querySelectorAll('.project-card')];
    if (!cards.length) return;
    cards.forEach(c => c.querySelectorAll('.tech-pill').forEach((t, i) => t.style.setProperty('--p', i)));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    cards.forEach(card => {
      const btn = card.querySelector('.hover-overlay .btn-terminal');
      const label = btn ? btn.textContent.trim() : '';
      let typer = 0;
      card.addEventListener('pointerenter', () => {
        if (!btn) return;
        clearTimeout(typer); let n = 0; btn.classList.add('typing'); btn.textContent = '';
        const tick = () => { btn.textContent = label.slice(0, ++n); if (n < label.length) typer = setTimeout(tick, 18); else btn.classList.remove('typing'); };
        typer = setTimeout(tick, 120);
      });
      card.addEventListener('pointerleave', () => {
        clearTimeout(typer); if (btn) { btn.textContent = label; btn.classList.remove('typing'); }
        card.classList.remove('tilting'); card.style.removeProperty('--rx'); card.style.removeProperty('--ry');
      });
      if (fine) card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add('tilting');
        card.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      });
    });

    let timer = 0;
    function pingOne() {
      const idle = cards.filter(c => !c.matches(':hover'));
      const c = idle[(Math.random() * idle.length) | 0];
      if (!c) return;
      c.classList.remove('ping'); void c.offsetWidth; c.classList.add('ping');
      setTimeout(() => c.classList.remove('ping'), 1400);
    }
    new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(() => { if (!document.hidden) pingOne(); }, 2600);
    }, { threshold: 0.25 }).observe(document.getElementById('projects'));
  })();

  (function () {

    const sb = document.getElementById('sound-toggle');
    function paint() {
      const on = window.sfx.on;
      sb.setAttribute('aria-pressed', on); sb.setAttribute('aria-label', on ? 'Sound effects on' : 'Sound effects off');
      sb.innerHTML = `<i class="fa-solid ${on ? 'fa-volume-high' : 'fa-volume-xmark'}"></i>`;
    }
    sb.addEventListener('click', () => window.sfx.set(!window.sfx.on));
    document.addEventListener('sfxchange', paint); paint();

    document.addEventListener('pointerdown', e => {
      if (!window.sfx.on || e.target.closest('#sound-toggle')) return;
      if (e.target.closest('a, button')) window.sfx.click();
      else if (!e.target.closest('input, textarea, #secret-console')) window.sfx.pulse();
    });

    const nb = document.getElementById('nav-mobile'), mm = document.getElementById('mobile-menu');
    new MutationObserver(() => nb.setAttribute('aria-expanded', !mm.classList.contains('hidden'))).observe(mm, { attributes: true, attributeFilter: ['class'] });
    const tb = document.getElementById('theme-toggle');
    const tp = () => tb.setAttribute('aria-pressed', document.body.classList.contains('light-mode'));
    tb.addEventListener('click', () => setTimeout(tp, 0)); tp();

    const toast = document.createElement('div'); toast.id = 'toast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast);
    let tt; window.showToast = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2600); };

    const at = document.getElementById('accent-toggle'), am = document.getElementById('accent-menu');
    const swatches = [...am.querySelectorAll('button')];
    const mark = () => { const cur = document.documentElement.dataset.accent || 'green'; swatches.forEach(b => b.setAttribute('aria-checked', b.dataset.accent === cur)); };
    const openMenu = v => { am.hidden = !v; at.setAttribute('aria-expanded', v); if (v) (swatches.find(b => b.getAttribute('aria-checked') === 'true') || swatches[0]).focus(); };
    at.addEventListener('click', () => openMenu(am.hidden));
    swatches.forEach((b, i) => {
      b.addEventListener('click', e => { const r = b.getBoundingClientRect(); setAccent(b.dataset.accent, r.left + r.width / 2, r.top + r.height / 2); openMenu(false); at.focus(); });
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); swatches[(i + (e.key === 'ArrowRight' ? 1 : swatches.length - 1)) % swatches.length].focus(); }
        if (e.key === 'Escape') { openMenu(false); at.focus(); }
      });
    });
    document.addEventListener('pointerdown', e => { if (!am.hidden && !e.target.closest('#accent-wrap')) openMenu(false); });
    document.addEventListener('accentchange', mark); mark();

    const code = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    let k = 0;
    document.addEventListener('keydown', e => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      k = key === code[k] ? k + 1 : (key === code[0] ? 1 : 0);
      if (k === code.length) {
        k = 0;
        window.showToast('CHEAT CODE ACCEPTED: +30 LIVES');
        if (window.sfx) window.sfx.grant();
        if (typeof matrixRain === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(() => matrixRain(5000), 500);
      }
    });

    console.log('%c> DPD_', 'color:#1fa826;font:700 28px JetBrains Mono,monospace;text-shadow:0 0 10px rgba(31,168,38,.6)');
    console.log('%cReading the source? Good instinct.\nThere is a flag hidden in this page. Find it and submit it in the site console (press `).\nRecruiters: type "contact" in that console, or just email deekshantdahal@gmail.com.', 'color:#1fa826;font:12px JetBrains Mono,monospace;line-height:1.6');
  })();
