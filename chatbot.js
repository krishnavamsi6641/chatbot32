/* Ember chatbot: animated avatar, quick replies, voice in/out. No build step, no dependencies. */
(function () {
  'use strict';

  // ---------- Settings: edit these ----------
  const CONFIG = {
    botName: 'Ember',
    business: 'Ember & Leaf',
    greeting: "Hi, I'm Ember. I can help with the menu, opening hours and reservations.",
    startChips: ['Opening hours', 'Vegetarian options', 'Book a table'],
    reservationAnchor: '#reserve', // id of your reservation form, if the page has one
    // Optional: URL of YOUR backend (e.g. a serverless function) that returns {"reply": "..."}.
    // Never put an API key in this file; anyone can read it. Leave empty to use the built-in answers.
    apiUrl: ''
  };

  // ---------- Built-in knowledge base: edit answers here ----------
  const KB = [
    { keys: ['hello', 'hi ', 'hey', 'good morning', 'good evening'], reply: 'Hello! What would you like to know?', chips: ['Opening hours', 'See the menu', 'Book a table'] },
    { keys: ['hour', 'open', 'close', 'time', 'when'], reply: "We're open Tuesday to Sunday, 12 pm to 10 pm. We're closed on Mondays.", chips: ['Book a table', 'Where are you?'] },
    { keys: ['vegetarian', 'vegan', 'veg ', 'plant'], reply: 'Plenty. Vegetarian dishes are tagged on the menu, including charred cabbage, wood-oven flatbread and fire-roasted cauliflower. Many can be made vegan on request.', chips: ['Allergies', 'See the menu'] },
    { keys: ['menu', 'dish', 'food', 'eat', 'starter', 'main', 'dessert', 'recommend'], reply: 'Our starters start at $8, mains at $19 and desserts at $8. Guests love the charred cabbage and the oak-grilled lamb ribs. The full menu is in the Menu section of this site.', chips: ['Vegetarian options', 'Prices'] },
    { keys: ['price', 'cost', 'expensive', 'how much'], reply: 'Starters are $8 to $13, mains $19 to $28, and desserts $8 to $9.', chips: ['See the menu', 'Book a table'] },
    { keys: ['allerg', 'gluten', 'nut', 'dairy', 'intoleran'], reply: "Please tell us about any allergy when you book or when you order, and the kitchen will adapt. Note that everything is prepared in one kitchen, so we can't promise a nut-free or gluten-free environment.", chips: ['Book a table'] },
    { keys: ['book', 'reserv', 'table', 'seat'], reply: 'You can reserve a table using the form on this page. Choose a date, time and number of guests, and we will confirm by email within a few hours. For groups of more than 12, email us.', chips: ['Opening hours', 'Allergies'], action: 'reserve' },
    { keys: ['where', 'address', 'location', 'park', 'direction'], reply: "We're at 12 Orchard Lane. There is free street parking after 6 pm and a public car park two minutes away.", chips: ['Opening hours', 'Contact'] },
    { keys: ['contact', 'phone', 'call', 'email', 'reach'], reply: 'Email us at hello@example.com and we will reply within one business day.', chips: ['Book a table'] },
    { keys: ['thank', 'thanks', 'great', 'perfect'], reply: "You're welcome! Anything else I can help with?", chips: ['Opening hours', 'See the menu'] },
    { keys: ['bye', 'goodbye', 'see you'], reply: 'Goodbye! We hope to see you soon.', chips: [] }
  ];
  const FALLBACK = { reply: "I'm not sure about that one. I can help with hours, the menu, prices, allergies and reservations, or you can email hello@example.com.", chips: ['Opening hours', 'See the menu', 'Book a table'] };

  function localReply(text) {
    const q = ' ' + text.toLowerCase() + ' ';
    let best = null, bestScore = 0;
    KB.forEach((item) => {
      const score = item.keys.reduce((n, k) => n + (q.includes(k) ? 1 : 0), 0);
      if (score > bestScore) { best = item; bestScore = score; }
    });
    return best || FALLBACK;
  }

  async function getReply(text, history) {
    if (CONFIG.apiUrl) {
      try {
        const res = await fetch(CONFIG.apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text, history }) });
        if (res.ok) { const data = await res.json(); if (data.reply) return { reply: String(data.reply), chips: [] }; }
      } catch (e) { /* fall back to built-in answers */ }
    }
    return localReply(text);
  }

  // ---------- Avatar (inline SVG so it can animate) ----------
  const AVATAR = '<svg class="eb-avatar" viewBox="0 0 120 120" role="img" aria-label="' + CONFIG.botName + '">' +
    '<rect width="120" height="120" fill="#1f2a5a"/>' +
    '<path d="M18 120c0-27 19-42 42-42s42 15 42 42z" fill="#d8432b"/>' +
    '<path d="M44 82h32l-4 14H48z" fill="#fff" opacity=".9"/>' +
    '<circle cx="60" cy="52" r="25" fill="#e8b998"/>' +
    '<path d="M33 50c0-20 12-28 27-28s27 8 27 28c-7-10-16-14-27-14s-20 4-27 14z" fill="#2b1b14"/>' +
    '<path d="M42 18h36l-3-10H45z" fill="#fff"/><rect x="42" y="18" width="36" height="6" fill="#f3efe8"/>' +
    '<g class="brows" stroke="#2b1b14" stroke-width="2.4" stroke-linecap="round"><path d="M43 45q6-3 12 0"/><path d="M65 45q6-3 12 0"/></g>' +
    '<g class="eyes"><ellipse cx="49" cy="53" rx="5.5" ry="6" fill="#fff"/><ellipse cx="71" cy="53" rx="5.5" ry="6" fill="#fff"/>' +
    '<g class="pupils"><circle cx="49" cy="53" r="3" fill="#222"/><circle cx="71" cy="53" r="3" fill="#222"/></g></g>' +
    '<path class="mouth-smile" d="M50 66q10 9 20 0" stroke="#7a2a1f" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<ellipse class="mouth-open" cx="60" cy="68" rx="7" ry="6" fill="#7a2a1f"/>' +
    '</svg>';

  // ---------- Build the widget ----------
  const root = document.createElement('div');
  root.className = 'eb';
  root.innerHTML =
    '<button class="eb-launcher" type="button" aria-label="Chat with ' + CONFIG.botName + '" aria-expanded="false">' + AVATAR + '</button>' +
    '<div class="eb-hint">Questions? Ask ' + CONFIG.botName + '</div>' +
    '<section class="eb-panel" role="dialog" aria-label="Chat with ' + CONFIG.botName + '">' +
      '<div class="eb-head">' + AVATAR +
        '<div class="eb-title"><strong>' + CONFIG.botName + '</strong><span class="eb-status">' + CONFIG.business + ' assistant</span></div>' +
        '<button class="eb-icon eb-voice" type="button" aria-pressed="false" aria-label="Read replies aloud" title="Read replies aloud">&#128266;</button>' +
        '<button class="eb-icon eb-close" type="button" aria-label="Close chat">&#10005;</button>' +
      '</div>' +
      '<div class="eb-log" role="log" aria-live="polite"></div>' +
      '<form class="eb-form" autocomplete="off">' +
        '<button class="eb-mic" type="button" aria-pressed="false" aria-label="Speak your question" title="Speak your question">&#127908;</button>' +
        '<input class="eb-input" type="text" placeholder="Type your question" aria-label="Your message" maxlength="300">' +
        '<button class="eb-send" type="submit">Send</button>' +
      '</form>' +
    '</section>';
  document.body.appendChild(root);

  const $ = (s) => root.querySelector(s);
  const launcher = $('.eb-launcher'), hint = $('.eb-hint'), panel = $('.eb-panel'), log = $('.eb-log');
  const form = $('.eb-form'), input = $('.eb-input'), headAvatar = $('.eb-head .eb-avatar');
  const voiceBtn = $('.eb-voice'), micBtn = $('.eb-mic');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const history = [];
  let greeted = false, typing = false, ttsOn = false, ttsSpeaking = false, thinking = false;

  function updateAvatar() {
    headAvatar.classList.toggle('is-speaking', typing || ttsSpeaking);
    headAvatar.classList.toggle('is-thinking', thinking);
  }

  // Eyes follow the pointer
  document.addEventListener('mousemove', (e) => {
    if (reduceMotion) return;
    root.querySelectorAll('.eb-avatar').forEach((svg) => {
      const r = svg.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200) * 3;
      svg.querySelector('.pupils').style.transform = 'translate(' + (dx / d * k).toFixed(1) + 'px,' + (dy / d * k).toFixed(1) + 'px)';
    });
  });

  // ---------- Messages ----------
  function scrollDown() { log.scrollTop = log.scrollHeight; }

  function addRow(who) {
    const row = document.createElement('div');
    row.className = 'eb-row ' + who;
    if (who === 'bot') row.insertAdjacentHTML('beforeend', AVATAR);
    const bubble = document.createElement('div');
    bubble.className = 'eb-bubble';
    row.appendChild(bubble);
    log.appendChild(row);
    scrollDown();
    return { row, bubble };
  }

  function addChips(labels) {
    if (!labels || !labels.length) return;
    const box = document.createElement('div');
    box.className = 'eb-chips';
    labels.forEach((label) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'eb-chip'; b.textContent = label;
      b.addEventListener('click', () => { box.remove(); send(label); });
      box.appendChild(b);
    });
    log.appendChild(box);
    scrollDown();
  }

  function speak(text) {
    if (!ttsOn || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.onstart = () => { ttsSpeaking = true; updateAvatar(); };
    u.onend = u.onerror = () => { ttsSpeaking = false; updateAvatar(); };
    window.speechSynthesis.speak(u);
  }

  function botSay(item) {
    thinking = true; updateAvatar();
    const t = addRow('bot');
    t.bubble.innerHTML = '<span class="eb-dots" aria-label="Typing"><span></span><span></span><span></span></span>';
    setTimeout(() => {
      thinking = false;
      t.bubble.textContent = '';
      history.push({ role: 'assistant', content: item.reply });
      speak(item.reply);
      const finish = () => { typing = false; updateAvatar(); addChips(item.chips); if (item.action === 'reserve') maybeShowReserve(); };
      if (reduceMotion) { t.bubble.textContent = item.reply; finish(); return; }
      typing = true; updateAvatar();
      let i = 0;
      const timer = setInterval(() => {
        t.bubble.textContent = item.reply.slice(0, ++i);
        scrollDown();
        if (i >= item.reply.length) { clearInterval(timer); finish(); }
      }, 16);
    }, reduceMotion ? 0 : 600 + Math.random() * 400);
  }

  function maybeShowReserve() {
    const target = document.querySelector(CONFIG.reservationAnchor);
    if (!target) return;
    const box = document.createElement('div');
    box.className = 'eb-chips';
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'eb-chip'; b.textContent = 'Go to reservation form';
    b.addEventListener('click', () => { closePanel(); target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); });
    box.appendChild(b);
    log.appendChild(box);
    scrollDown();
  }

  async function send(text) {
    text = text.trim();
    if (!text || typing || thinking) return;
    addRow('user').bubble.textContent = text;
    history.push({ role: 'user', content: text });
    input.value = '';
    thinking = true; updateAvatar();
    const reply = await getReply(text, history);
    botSay(reply);
  }

  // ---------- Open / close ----------
  function openPanel() {
    panel.classList.add('open');
    launcher.style.display = 'none'; hint.hidden = true;
    launcher.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; botSay({ reply: CONFIG.greeting, chips: CONFIG.startChips }); }
    input.focus();
  }
  function closePanel() {
    panel.classList.remove('open');
    launcher.style.display = ''; launcher.setAttribute('aria-expanded', 'false');
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    launcher.focus();
  }
  launcher.addEventListener('click', openPanel);
  $('.eb-close').addEventListener('click', closePanel);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('open')) closePanel(); });
  form.addEventListener('submit', (e) => { e.preventDefault(); send(input.value); });
  setTimeout(() => { hint.hidden = true; }, 12000);

  // ---------- Voice output ----------
  if (!('speechSynthesis' in window)) voiceBtn.hidden = true;
  voiceBtn.addEventListener('click', () => {
    ttsOn = !ttsOn;
    voiceBtn.setAttribute('aria-pressed', String(ttsOn));
    if (!ttsOn) { window.speechSynthesis.cancel(); ttsSpeaking = false; updateAvatar(); }
  });

  // ---------- Voice input (Chrome) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { micBtn.hidden = true; } else {
    const rec = new SR();
    rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 1;
    rec.onresult = (e) => send(e.results[0][0].transcript);
    rec.onend = () => micBtn.setAttribute('aria-pressed', 'false');
    rec.onerror = () => micBtn.setAttribute('aria-pressed', 'false');
    micBtn.addEventListener('click', () => {
      if (micBtn.getAttribute('aria-pressed') === 'true') { rec.stop(); return; }
      window.speechSynthesis && window.speechSynthesis.cancel();
      micBtn.setAttribute('aria-pressed', 'true');
      try { rec.start(); } catch (e) { micBtn.setAttribute('aria-pressed', 'false'); }
    });
  }
})();
