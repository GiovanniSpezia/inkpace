// leggo i record e scarto quelli non validi
const loadHistory = () => {
  const data = load("ip-hist", []);
  if (!Array.isArray(data)) return [];
  return data.filter((x) => x && typeof x.mode === "string" && Number.isFinite(x.wpm) && Number.isFinite(x.acc) && Number.isFinite(x.date));
};
// funzioni di supporto
const select = (s) => document.querySelector(s);
const load = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d;
  } catch {
    return d;
  }
};
const save = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
const escapeText = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const settings = Object.assign(
  {
    mode: "time",
    time: 30,
    count: 25,
    len: "medium",
    punct: false,
    nums: false,
    theme: "black",
    caret: "line",
    sound: false,
    live: true,
    custom: "Type your own text here and practise it as often as you like.",
  },
  load("ip-cfg", {}),
);
const input = select("#input"),
  wordsBox = select("#words"),
  modal = select("#modal");
const QUOTE_LENGTHS = {
  all: [0, 1e4],
  short: [0, 80],
  medium: [81, 160],
  long: [161, 300],
  huge: [301, 1e4],
};
const pickRandom = (a) => a[(Math.random() * a.length) | 0];
let game, timer, audio;

// crea una parola casuale
function word(i) {
  let w =
    settings.nums && Math.random() < 0.12
      ? String((Math.random() * 1000) | 0)
      : pickRandom(WORDS);
  if (settings.punct) {
    if (!i || /[.?!]$/.test(game.words[i - 1] || ""))
      w = w[0].toUpperCase() + w.slice(1);
    const r = Math.random();
    if (r < 0.1) w += ".";
    else if (r < 0.18) w += ",";
    else if (r < 0.2) w += "?";
    else if (r < 0.22) w = `"${w}"`;
  }
  return w;
}
const more = (n) => {
  while (n--) {
    game.words.push(word(game.words.length));
    addEl();
  }
};
function addEl() {
  const element = document.createElement("span");
  element.className = "word";
  wordsBox.append(element);
  draw(wordsBox.children.length - 1);
}
function draw(i) {
  const element = wordsBox.children[i],
    target = game.words[i] || "",
    typed = game.typed[i] || "";
  const length = Math.max(target.length, typed.length);
  // riuso le lettere già presenti, così le transizioni restano fluide
  while (element.children.length < length)
    element.append(document.createElement("span"));
  while (element.children.length > length) element.lastChild.remove();
  for (let j = 0; j < length; j++) {
    const letter = element.children[j];
    letter.textContent = target[j] ?? typed[j];
    let state = "";
    if (settings.mode === "zen") state = "ok";
    else if (j >= target.length) state = "extra";
    else if (j < typed.length) state = typed[j] === target[j] ? "ok" : "no";
    letter.className = state;
  }
  element.classList.toggle(
    "bad",
    i < game.i && typed !== target && settings.mode !== "zen",
  );
}
// sposta il cursore sulla lettera da scrivere
function moveCaret() {
  const word = wordsBox.children[game.i];
  if (!word) return;
  const letter = word.children[game.typed[game.i].length];
  const x = letter ? letter.offsetLeft : word.offsetLeft + word.offsetWidth;
  const y = word.offsetTop - Math.max(0, word.offsetTop - 52);
  select("#caret").style.transform = `translate(${x}px, ${y}px)`;
}

// prepara un nuovo test
function reset(quote) {
  clearInterval(timer);
  game = {
    words: [],
    typed: [""],
    i: 0,
    start: 0,
    keys: 0,
    good: 0,
    missed: {},
    samples: [],
    last: 0,
    done: false,
  };
  wordsBox.innerHTML = "";
  wordsBox.style.transform = "";
  input.value = "";
  select("#result").hidden = true;
  select("#test").hidden = false;
  const m = settings.mode;
  if (m === "quote" || m === "custom") {
    const [a, b] = QUOTE_LENGTHS[settings.len];
    const text =
      m === "custom"
        ? settings.custom
        : quote ||
          pickRandom(QUOTES.filter((q) => q.length >= a && q.length <= b));
    game.words = text.trim().split(/\s+/);
    game.words.forEach(addEl);
  } else if (m === "zen") {
    game.words = [""];
    addEl();
  } else more(m === "words" ? settings.count : 60);
  renderBar();
  status();
  input.focus();
  moveCaret();
  select("#view").animate(
    [
      { opacity: 0, translate: "0 10px" },
      { opacity: 1, translate: "0 0" },
    ],
    { duration: 300, easing: "ease-out" },
  );
}

function renderBar() {
  const btn = (k, v, label = v) =>
    `<button data-k="${k}" data-v="${v}" class="${settings[k] === v ? "on" : ""}">${label}</button>`;
  const off = ["time", "words"].includes(settings.mode) ? "" : "disabled";
  const sub = {
    time: [15, 30, 60, 120].map((n) => btn("time", n)),
    words: [10, 25, 50, 100].map((n) => btn("count", n)),
    quote: [
      ...Object.keys(QUOTE_LENGTHS).map((l) => btn("len", l)),
      '<button data-open="search">search</button>',
    ],
    custom: ['<button data-open="custom">edit text</button>'],
  }[settings.mode];
  select("#bar").innerHTML =
    `<div class="group">${["punct", "nums"].map((k) => `<button data-toggle="${k}" class="${settings[k] ? "on" : ""}" ${off}>${k === "punct" ? "punctuation" : "numbers"}</button>`).join("")}</div>
  <div class="group">${["time", "words", "quote", "zen", "custom"].map((m) => btn("mode", m)).join("")}</div>${sub ? `<div class="group">${sub.join("")}</div>` : ""}`;
}

const elapsed = () =>
  game.start ? (performance.now() - game.start) / 1000 : 0;
// calcolo di wpm e precisione
function score() {
  let chars = 0;
  game.typed.forEach((v, i) => {
    const t = game.words[i];
    if (settings.mode === "zen") chars += v.length + (i < game.i);
    else if (v === t) chars += v.length + (i < game.i);
    else if (i === game.i && t.startsWith(v)) chars += v.length;
  });
  const min = Math.max(elapsed(), 1) / 60;
  return {
    wpm: Math.round(chars / 5 / min),
    raw: Math.round(game.keys / 5 / min),
    acc: game.keys ? Math.round((game.good / game.keys) * 100) : 100,
  };
}
function status() {
  select("#counter").textContent =
    settings.mode === "time"
      ? Math.max(0, Math.ceil(settings.time - elapsed()))
      : settings.mode === "zen"
        ? `${game.i} words`
        : `${game.i}/${game.words.length}`;
  select("#live").textContent =
    settings.live && game.start ? `${score().wpm} wpm, ${score().acc}%` : "";
}
function tick() {
  const sec = Math.floor(elapsed());
  if (sec > game.samples.length) {
    game.samples.push({ wpm: score().wpm, raw: (game.keys - game.last) * 12,
      errors: (game.errors || 0) - (game.counted || 0), });
    game.last = game.keys;
    game.counted = game.errors || 0;
  }
  status();
  if (settings.mode === "time" && elapsed() >= settings.time) finish();
}
function click(ok) {
  if (!settings.sound) return;
  audio ||= new AudioContext();
  const o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = ok ? 520 : 170;
  g.gain.value = 0.04;
  o.connect(g).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + 0.03);
}

// segno il punto dell'errore, resta anche se poi correggo
function markMistake(position) {
  game.mistakes = game.mistakes || {};
  game.mistakes[game.i + "-" + position] = true;
  game.errors = (game.errors || 0) + 1;
}
// qui gestisco la scrittura
input.addEventListener("input", () => {
  if (game.done) return;
  const val = input.value,
    space = /\s$/.test(val),
    v = val.trim(),
    old = game.typed[game.i],
    t = game.words[game.i];
  if (!game.start && v) {
    game.start = performance.now();
    timer = setInterval(tick, 100);
  }
  if (v.length > old.length) {
    for (let j = old.length; j < v.length; j++) {
      const ok = settings.mode === "zen" || v[j] === t[j];
      if (!ok) markMistake(j);
      game.keys++;
      ok
        ? game.good++
        : t[j] && (game.missed[t[j]] = (game.missed[t[j]] || 0) + 1);
      click(ok);
    }
  }
  game.typed[game.i] = settings.mode === "zen" ? v : v.slice(0, t.length + 10);
  if (settings.mode === "zen") game.words[game.i] = v;
  input.value = game.typed[game.i];
  const last = game.i === game.words.length - 1 && settings.mode !== "zen";
  if (space && v) {
    game.keys++;
    if (settings.mode === "zen" || v === t) game.good++;
    if (last) return finish();
    game.i++;
    game.typed[game.i] = "";
    input.value = "";
    if (settings.mode === "zen") {
      game.words.push("");
      addEl();
    }
    if (settings.mode === "time" && game.words.length - game.i < 30) more(30);
    draw(game.i - 1);
  }
  draw(game.i);
  scroll();
  status();
  if (last && v === t) finish();
});
function scroll() {
  const element = wordsBox.children[game.i];
  wordsBox.style.transform = `translateY(${-Math.max(0, element.offsetTop - 52)}px)`;
  moveCaret();
}
input.addEventListener("keydown", (e) => {
  select("#caps").hidden = !e.getModifierState?.("CapsLock");
  if (
    e.key === "Backspace" &&
    !input.value &&
    game.i &&
    (settings.mode === "zen" ||
      game.typed[game.i - 1] !== game.words[game.i - 1])
  ) {
    e.preventDefault();
    if (settings.mode === "zen") {
      game.words.pop();
      game.typed.pop();
      wordsBox.lastChild.remove();
    } else game.typed.length = game.i;
    const prev = game.i--;
    input.value = game.typed[game.i];
    if (wordsBox.children[prev] && settings.mode !== "zen") draw(prev);
    draw(game.i);
    scroll();
  }
  if (e.key === "Enter" && e.shiftKey && settings.mode === "zen" && game.start)
    finish();
});
input.addEventListener("paste", (e) => e.preventDefault());

// schermata dei risultati
function finish() {
  if (game.done) return;
  game.done = true;
  clearInterval(timer);
  const time =
      settings.mode === "time"
        ? settings.time
        : Math.round(elapsed() * 10) / 10,
    r = score();
  if (!game.samples.length) game.samples.push({ wpm: r.wpm, raw: r.raw });
  // errori fatti dopo l'ultimo secondo intero
  const lastSample = game.samples[game.samples.length - 1];
  lastSample.errors = (lastSample.errors || 0) + (game.errors || 0) - (game.counted || 0);
  game.counted = game.errors || 0;
  const raws = game.samples.map((s) => s.raw),
    avg = raws.reduce((a, b) => a + b, 0) / raws.length;
  const dev = Math.sqrt(
    raws.reduce((a, b) => a + (b - avg) ** 2, 0) / raws.length,
  );
  const cons = Math.max(0, Math.round(100 - (dev / (avg || 1)) * 100));
  const param =
    { time: settings.time, words: settings.count, quote: settings.len }[
      settings.mode
    ] || "";
  const mode = [
    settings.mode,
    param,
    ["time", "words"].includes(settings.mode) && settings.punct ? "punct" : "",
    ["time", "words"].includes(settings.mode) && settings.nums ? "nums" : "",
  ]
    .join(" ")
    .trim();
  const hist = loadHistory(),
    pb = hist.filter((h) => h.mode === mode).every((h) => r.wpm > h.wpm);
  save(
    "ip-hist",
    [{ ...r, mode, time, date: Date.now() }, ...hist].slice(0, 200),
  );
  const max = Math.max(10, ...game.samples.flatMap((s) => [s.wpm, s.raw])),
    n = game.samples.length;
  const line = (k, c) =>
    `<polyline fill="none" stroke="var(${c})" stroke-width="2" vector-effect="non-scaling-stroke" points="${(n > 1 ? game.samples : [game.samples[0], game.samples[0]]).map((s, i) => `${(i / Math.max(1, n - 1)) * 600},${190 - (s[k] / max) * 180}`).join(" ")}"/>`;
  // un pallino rosso dove ho sbagliato (path cortissimo = punto tondo)
  const dots = game.samples
    .map((s, i) => {
      if (!s.errors) return "";
      const x = n > 1 ? (i / (n - 1)) * 600 : 300;
      const y = 190 - (s.raw / max) * 180;
      return `<path d="M${x} ${y}h0.01" stroke="var(--err)" stroke-width="10" stroke-linecap="round" vector-effect="non-scaling-stroke"><title>${s.errors} mistakes</title></path>`;
    })
    .join("");
  const miss = Object.entries(game.missed)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k, v]) => `<kbd>${escapeText(k)}</kbd> ×${v}`)
    .join("  ");
  select("#result").innerHTML =
    `${pb ? "<p>New personal best</p>" : ""}<div class="big">${r.wpm} wpm</div>
  <div class="stats">${[
    ["accuracy", r.acc + "%"],
    ["raw", r.raw],
    ["consistency", cons + "%"],
    ["time", time + "s"],
    ["test", mode],
  ]
    .map(([a, b]) => `<div>${a}<b>${b}</b></div>`)
    .join("")}</div>
  <svg class="chart" viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="Speed per second">${line("raw", "--muted")}${line("wpm", "--accent")}${dots}</svg>
  <p>Chart peak ${max} wpm. Accent line: speed. Grey line: raw. Red dots: mistakes.</p><p>${miss ? "Most missed keys: " + miss : "No missed keys."}</p><button id="next">Next test</button>`;
  select("#test").hidden = true;
  select("#result").hidden = false;
  select("#next").onclick = () => reset();
  select("#next").focus();
}

function apply() {
  Object.assign(document.body.dataset, {
    theme: settings.theme,
    caret: settings.caret,
  });
  save("ip-cfg", settings);
}
// menu dei comandi
function commands() {
  const set = (k, v) => () => {
    settings[k] = v;
    apply();
    reset();
  };
  return [
    ["Restart test", () => reset()],
    ...["time", "words", "quote", "zen", "custom"].map((m) => [
      `Mode: ${m}`,
      set("mode", m),
    ]),
    ...["black", "white", "black orange", "white orange"].map((t) => [`Theme: ${t}`, set("theme", t)]),
    ...["line", "block", "underline"].map((c) => [
      `Caret: ${c}`,
      set("caret", c),
    ]),
    [
      `Key sounds: turn ${settings.sound ? "off" : "on"}`,
      set("sound", !settings.sound),
    ],
    [
      `Live speed: turn ${settings.live ? "off" : "on"}`,
      set("live", !settings.live),
    ],
    [
      "Full screen",
      () =>
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen(),
    ],
  ];
}
function list(items, placeholder) {
  select("#body").innerHTML =
    `<input class="field" placeholder="${placeholder}" autofocus><div id="list"></div>`;
  const q = select("#body input");
  let found,
    sel = 0;
  const run = (i) => {
    if (found[i]) {
      modal.close();
      found[i][1]();
    }
  };
  const paint = () => {
    found = items.filter((x) =>
      x[0].toLowerCase().includes(q.value.toLowerCase()),
    );
    select("#list").innerHTML =
      found
        .map(
          (x, i) =>
            `<button class="item ${i === sel ? "on" : ""}" data-i="${i}">${escapeText(x[0])}</button>`,
        )
        .join("") || "<p>No matches. Try another word.</p>";
    select("#list .on")?.scrollIntoView({ block: "nearest" });
  };
  q.oninput = () => {
    sel = 0;
    paint();
  };
  q.onkeydown = (e) => {
    const d = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (d) {
      e.preventDefault();
      sel = (sel + d + found.length) % (found.length || 1);
      paint();
    }
    if (e.key === "Enter") {
      e.preventDefault();
      run(sel);
    }
  };
  select("#list").onclick = (e) =>
    e.target.dataset.i && run(+e.target.dataset.i);
  paint();
}
function open(name) {
  if (modal.open) return;
  modal.showModal();
  if (name === "info" || name === "author") modal.focus();
  const b = select("#body");
  if (name === "author") {
    // popup con le mie informazioni
    b.innerHTML = `<div class="profile">
        <span class="avatar">GS</span>
        <div><h2>Giovanni Spezia</h2><p class="sub">Developer and cybersecurity student</p></div>
      </div>
      <p>Hi! I study network security at the University of Milan. I like understanding how systems work and learning how to protect them.</p>
      <p>I also build websites, apps and Minecraft plugins, and I am the founder of MythicMaster, a Dungeons &amp; Dragons community.</p>
      <div class="tags"><span>Cybersecurity</span><span>Development</span><span>Calisthenics</span></div>
      <div class="social">
        <a href="https://giospezia.it" target="_blank" rel="noopener">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
          giospezia.it
        </a>
        <a href="https://www.instagram.com/giospezia06/" target="_blank" rel="noopener">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor"/></svg>
          @giospezia06
        </a>
      </div>`;
  }
  if (name === "commands") list(commands(), "Search settings and commands");
  if (name === "search")
    list(
      QUOTES.map((t) => [t, () => reset(t)]),
      "Search quotes",
    );
  if (name === "info") {
    b.innerHTML = `<h2>About Inkpace</h2>
      <p class="sub">A calm place to practise typing in English.</p>
      <p>Inkpace is a personal project by Giovanni Spezia, built with plain HTML, CSS and JavaScript. The idea is simple: no accounts, no ads, just you and the words.</p>
      <div class="cards">
        <div><b>Five modes</b>Time, words, quote, zen and your own custom text.</div>
        <div><b>Your style</b>Four themes, three carets and optional key sounds.</div>
        <div><b>Your progress</b>Live speed, charts, missed keys and personal bests.</div>
        <div><b>Private</b>Settings and records stay in this browser.</div>
      </div>
      <h3>How the score works</h3>
      <p>WPM counts the characters in correct words, divided by five, per minute. Raw counts every keystroke. Accuracy is the share of correct keystrokes.</p>
      <h3>Shortcuts</h3>
      <p><kbd>Tab</kbd> then <kbd>Enter</kbd> restarts, <kbd>Esc</kbd> opens commands, <kbd>Shift</kbd> + <kbd>Enter</kbd> ends zen mode.</p>`;
  }
  if (name === "custom") {
    b.innerHTML = `<h2>Your text</h2><textarea class="field" rows="7">${escapeText(settings.custom)}</textarea><button class="on">Use this text</button>`;
    b.querySelector("button").onclick = () => {
      const v = b.querySelector("textarea").value.trim();
      if (!v) return;
      settings.custom = v;
      apply();
      modal.close();
      reset();
    };
  }
  if (name === "stats") {
    const h = loadHistory(),
      best = {};
    h.forEach((x) => {
      if (!best[x.mode] || x.wpm > best[x.mode].wpm) best[x.mode] = x;
    });
    const table = (a) =>
      `<table><tr><th>Test</th><th>WPM</th><th>Accuracy</th><th>Date</th></tr>${a.map((x) => `<tr><td>${escapeText(x.mode)}</td><td>${x.wpm}</td><td>${x.acc}%</td><td>${new Date(x.date).toLocaleDateString("en-GB")}</td></tr>`).join("")}</table>`;
    b.innerHTML = h.length
      ? `<h2>Personal bests</h2>${table(Object.values(best))}<p></p><h2>Last 10 of ${h.length} tests</h2>${table(h.slice(0, 10))}<button id="clear">Delete records</button>`
      : "<h2>Records</h2><p>No records yet. Finish a test to see it here.</p>";
    const c = select("#clear");
    if (c)
      c.onclick = () => {
        if (c.textContent === "Click again to delete") {
          save("ip-hist", []);
          modal.close();
        } else c.textContent = "Click again to delete";
      };
  }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, #view");
  if (!b) return;
  const d = b.dataset;
  if (d.open) open(d.open);
  else if (d.k) {
    settings[d.k] = typeof settings[d.k] === "number" ? +d.v : d.v;
    apply();
    reset();
  } else if (d.toggle) {
    settings[d.toggle] = !settings[d.toggle];
    apply();
    reset();
  } else if (b.id === "restart") reset();
  else if (b.id === "view") input.focus();
});
document.addEventListener("keydown", (e) => {
  if (modal.open) return;
  if (
    e.key === "Escape" ||
    (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "p")
  ) {
    e.preventDefault();
    open("commands");
  } else if (e.key === "Tab" && document.activeElement === input) {
    e.preventDefault();
    select("#restart").focus();
  } else if (e.key === "Tab" && !select("#result").hidden) {
    e.preventDefault();
    select("#next").focus();
  }
});
modal.addEventListener("close", () => !game.done && input.focus());
apply();
reset();
window.addEventListener("resize", scroll);
document.fonts.ready.then(moveCaret);
