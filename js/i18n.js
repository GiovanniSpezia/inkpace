// tutti i testi del sito nelle due lingue
const TEXTS = {
  en: {
    title: "Inkpace: typing practice", records: "Records", about: "About", settings: "Settings",
    caps: "Caps Lock is on", typeHere: "Type here", close: "Close", restart: "Restart",
    hint: "<kbd>Tab</kbd> then <kbd>Enter</kbd> to restart · <kbd>Esc</kbd> for commands · <kbd>Shift</kbd>+<kbd>Enter</kbd> to finish zen",
    madeBy: "Made with love by",
    punct: "punctuation", nums: "numbers", time: "time", words: "words", quote: "quote", zen: "zen", custom: "custom",
    all: "all", short: "short", medium: "medium", long: "long", huge: "huge", search: "search", editText: "edit text",
    wordsCount: "words", newBest: "New personal best", accuracy: "accuracy", raw: "raw", consistency: "consistency",
    duration: "time", test: "test", chartLabel: "Speed per second", mistakes: "mistakes",
    legend: (max) => `Chart peak ${max} wpm. Accent line: speed. Grey line: raw. Red dots: mistakes.`,
    missed: "Most missed keys:", noMissed: "No missed keys.", next: "Next test",
    restartTest: "Restart test", mode: "Mode", theme: "Theme", caret: "Caret", language: "Language",
    themes: { black: "black", white: "white", "black orange": "black orange", "white orange": "white orange" },
    carets: { line: "line", block: "block", underline: "underline" },
    soundOn: "Key sounds: turn on", soundOff: "Key sounds: turn off",
    liveOn: "Live speed: turn on", liveOff: "Live speed: turn off", fullScreen: "Full screen",
    searchCommands: "Search settings and commands", searchQuotes: "Search quotes", noMatches: "No matches. Try another word.",
    customDefault: "Type your own text here and practise it as often as you like.",
    yourText: "Your text", useText: "Use this text",
    wpm: "WPM", acc: "Accuracy", date: "Date", bests: "Personal bests",
    lastTests: (n) => `Last 10 of ${n} tests`, deleteRecords: "Delete records", confirmDelete: "Click again to delete",
    noRecords: "No records yet. Finish a test to see it here.", locale: "en-GB",
    author: `<p>Hi! I study network security at the University of Milan. I like understanding how systems work and learning how to protect them.</p>
      <p>I also build websites, apps and Minecraft plugins, and I am the founder of MythicMaster, a Dungeons &amp; Dragons community.</p>
      <div class="tags"><span>Cybersecurity</span><span>Development</span><span>Calisthenics</span></div>`,
    role: "Developer and cybersecurity student",
    info: `<h2>About Inkpace</h2>
      <p class="sub">A calm place to practise typing in English and Italian.</p>
      <p>Inkpace is a personal project by Giovanni Spezia, built with plain HTML, CSS and JavaScript. The idea is simple: no accounts, no ads, just you and the words.</p>
      <div class="cards">
        <div><b>Five modes</b>Time, words, quote, zen and your own custom text.</div>
        <div><b>Your style</b>Two languages, four themes, three carets and optional key sounds.</div>
        <div><b>Your progress</b>Live speed, charts, missed keys and personal bests.</div>
        <div><b>Private</b>Settings and records stay in this browser.</div>
      </div>
      <h3>How the score works</h3>
      <p>WPM counts the characters in correct words, divided by five, per minute. Raw counts every keystroke. Accuracy is the share of correct keystrokes.</p>
      <h3>Shortcuts</h3>
      <p><kbd>Tab</kbd> then <kbd>Enter</kbd> restarts, <kbd>Esc</kbd> opens commands, <kbd>Shift</kbd> + <kbd>Enter</kbd> ends zen mode.</p>`,
  },
  it: {
    title: "Inkpace: allenati a scrivere", records: "Record", about: "Info", settings: "Impostazioni",
    caps: "Blocco maiuscole attivo", typeHere: "Scrivi qui", close: "Chiudi", restart: "Ricomincia",
    hint: "<kbd>Tab</kbd> poi <kbd>Invio</kbd> per ricominciare · <kbd>Esc</kbd> per i comandi · <kbd>Shift</kbd>+<kbd>Invio</kbd> per chiudere lo zen",
    madeBy: "Fatto con amore da",
    punct: "punteggiatura", nums: "numeri", time: "tempo", words: "parole", quote: "citazioni", zen: "zen", custom: "libero",
    all: "tutte", short: "brevi", medium: "medie", long: "lunghe", huge: "enormi", search: "cerca", editText: "modifica testo",
    wordsCount: "parole", newBest: "Nuovo record personale", accuracy: "precisione", raw: "grezzo", consistency: "costanza",
    duration: "tempo", test: "test", chartLabel: "Velocità al secondo", mistakes: "errori",
    legend: (max) => `Picco del grafico ${max} wpm. Linea principale: velocità. Linea grigia: grezzo. Pallini rossi: errori.`,
    missed: "Tasti sbagliati più spesso:", noMissed: "Nessun tasto sbagliato.", next: "Prossimo test",
    restartTest: "Ricomincia il test", mode: "Modalità", theme: "Tema", caret: "Cursore", language: "Lingua",
    themes: { black: "nero", white: "bianco", "black orange": "nero e arancione", "white orange": "bianco e arancione" },
    carets: { line: "linea", block: "blocco", underline: "sottolineato" },
    soundOn: "Suoni dei tasti: attiva", soundOff: "Suoni dei tasti: disattiva",
    liveOn: "Velocità in tempo reale: attiva", liveOff: "Velocità in tempo reale: disattiva", fullScreen: "Schermo intero",
    searchCommands: "Cerca impostazioni e comandi", searchQuotes: "Cerca citazioni", noMatches: "Nessun risultato. Prova un'altra parola.",
    customDefault: "Scrivi qui il tuo testo e allenati tutte le volte che vuoi.",
    yourText: "Il tuo testo", useText: "Usa questo testo",
    wpm: "WPM", acc: "Precisione", date: "Data", bests: "Record personali",
    lastTests: (n) => `Ultimi 10 test su ${n}`, deleteRecords: "Cancella i record", confirmDelete: "Clicca ancora per cancellare",
    noRecords: "Ancora nessun record. Finisci un test per vederlo qui.", locale: "it-IT",
    author: `<p>Ciao! Studio sicurezza delle reti all'Università di Milano. Mi piace capire come funzionano i sistemi e imparare a proteggerli.</p>
      <p>Creo anche siti, app e plugin per Minecraft, e sono il fondatore di MythicMaster, una community di Dungeons &amp; Dragons.</p>
      <div class="tags"><span>Cybersecurity</span><span>Sviluppo</span><span>Calisthenics</span></div>`,
    role: "Sviluppatore e studente di cybersecurity",
    info: `<h2>Informazioni su Inkpace</h2>
      <p class="sub">Un posto tranquillo per allenarsi a scrivere in italiano e in inglese.</p>
      <p>Inkpace è un progetto personale di Giovanni Spezia, fatto con HTML, CSS e JavaScript. L'idea è semplice: niente account, niente pubblicità, solo tu e le parole.</p>
      <div class="cards">
        <div><b>Cinque modalità</b>Tempo, parole, citazioni, zen e il tuo testo libero.</div>
        <div><b>Il tuo stile</b>Due lingue, quattro temi, tre cursori e suoni dei tasti a scelta.</div>
        <div><b>I tuoi progressi</b>Velocità in tempo reale, grafici, tasti sbagliati e record personali.</div>
        <div><b>Privato</b>Impostazioni e record restano in questo browser.</div>
      </div>
      <h3>Come si calcola il punteggio</h3>
      <p>Il WPM conta i caratteri delle parole corrette, divisi per cinque, al minuto. Il valore grezzo conta tutti i tasti premuti. La precisione è la quota di tasti corretti.</p>
      <h3>Scorciatoie</h3>
      <p><kbd>Tab</kbd> poi <kbd>Invio</kbd> ricomincia, <kbd>Esc</kbd> apre i comandi, <kbd>Shift</kbd> + <kbd>Invio</kbd> chiude la modalità zen.</p>`,
  },
};
