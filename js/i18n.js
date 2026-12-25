// Interface texts. To add a language: add it to LANGS and TEXT here, and to the texts in js/data/.
// Anything missing in a language falls back to English.
(function () {
  const LANGS = {
    en: { label: 'English', short: 'EN', voice: 'en-GB' },
    el: { label: 'Ελληνικά', short: 'ΕΛ', voice: 'el-GR' },
  };
  const TEXT = {
    en: {
      logo1: "Santa's", logo2: 'World Adventure', start: '▶ START GAME', resume: 'Continue mission', album: 'My postcards',
      language: 'Language', howOld: 'How old are you?', years: '{n} years', letters: '{n} letters', chooseMode: 'How do you want to play?', chooseLevel: 'Choose your level',
      age1: 'Little Elf', age2: 'Junior Helper', age3: 'Master Explorer',
      modeClues: 'Letter clues', modeCluesAbout: 'The letter is full of clues. Work out where the child lives.',
      modeBlind: 'Mystery map', modeBlindAbout: 'The letter says the name. Find it on a map with no names!',
      learn: 'Step by step', learnAbout: 'Start with a few cities. The better you know them, the more you unlock!', tLearn: 'Unlocked cities', sLearn: 'Unlocked cities',
      opened: 'Well done! You unlocked: <b>{names}</b>', closed: 'Let’s practise the ones you know a little more, then we’ll open new ones again!', learnLeft: 'Letters without a mistake until new cities open: <b>{n}</b>', learnAll: 'You have unlocked every city!',
      where: 'Where shall we go?', allWorld: 'The whole world', allWorldAbout: 'All countries', someWorld: 'Only what I know', someWorldAbout: 'Choose one or more countries',
      placesCount: 'Countries: <b>{n}</b> · Cities: <b>{cities}</b>.', placesNow: 'All right! Now we play with: <b>{places}</b>', placesHint: 'With one country, you only look for its cities.',
      practice: 'Practice', practiceAbout: 'No score, and a “Show me” button.',
      l1: 'Very Easy', l2: 'Easy', l3: 'Normal', l4: 'Difficult', l5: 'Explorer',
      c1: '2 continents, lots of help', c2: 'A few more places, some help', c3: 'All continents, less help', c4: 'Many choices, no names on the map', c5: 'No choices: find it on the map!',
      b1: 'Find the right area, lots of help', b2: 'Find the right area, some help', b3: 'Find the right area, less help', b4: 'Get close to the city, little help', b5: 'Get very close. Real explorers only!',
      back: '◀ Back', play: 'Start mission 🛷', continent: 'continent', country: 'country', city: 'city',
      dear: 'Dear Santa,', name: 'My name is <b>{child}</b>.', love: 'Love, <b>{child}</b>', northPole: 'North Pole',
      clue: '🔎 Magic clue', target: '🧭 Find on the map', starts: 'It starts with the letter <b>{x}</b>.',
      step: 'Step {n} of {all}:', askContinent: 'Which continent does {child} live on?', askCountry: 'Which country in {place}?', askCity: 'Which city in {place}?',
      youngContinent: 'Read the letter and find the continent!', youngCountry: 'Read the letter and find the country!', youngCity: 'Read the letter and find the city!',
      tip: '💡 I need a tip', orBonus: '(without it: +{n})', solo: '+{n} without help!',
      useBoth: 'Press a button or tap the map.', useMap: 'Tap it on the map!', useDots: 'Tap the right golden dot or its area!', useBlind: 'Tap the spot where you think it is. Zoom in with ➕.',
      useArea: 'Tap the coloured area where the city is. Zoom in with ➕.', rightArea: '👏 Right area!', realMap: 'Real map', drawnMap: 'Drawn map',
      showMe: '👀 Show me', listen: 'Read it to me', noVoice: 'This device has no English voice installed.',
      level: 'Level', nowPlaying: 'Now playing <b>Level {n}: {name}</b>.',
      praise: ['Great job!', 'Brilliant!', 'You found it!', 'Fantastic!', 'Ho ho ho! Yes!'], cheer: ['Good try!', 'Nearly!', 'Keep going!', 'You can do it!'],
      right: '<b>{praise}</b> {place}! {points} {fact}', points: '+{n} points',
      wrong: '{cheer} That is <b>{place}</b>. Look <b>{dir}</b> from there.',
      hot: '🔥 Very close!', warm: '🙂 Getting warmer!', cold: '❄️ Still cold!', blindFar: '{temp} Go about <b>{km} km {dir}</b>.', blindYoung: '{temp} Look <b>{dir}</b>.', near: 'Here is <b>{place}</b>.',
      tapDots: 'Tap an area with a <b>golden dot</b>. You can zoom in with ➕.', otherContinent: 'That is in {place}. We are exploring <b>{now}</b> now!', otherCountry: 'That is <b>{place}</b>. Search inside <b>{now}</b>!',
      sea: 'Splash! That is the sea. Search inside <b>{now}</b>!', notChoice: 'That is <b>{place}</b>. Choose one of the bright ones!',
      dirs: ['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east'],
      arrows: ['right ➡️', 'up and right ↗️', 'up ⬆️', 'up and left ↖️', 'left ⬅️', 'down and left ↙️', 'down ⬇️', 'down and right ↘️'],
      delivered: 'Present delivered! 🎁', forChild: 'For {child}', didYouKnow: 'Did you know?', next: 'Next letter ✉️', finish: 'Finish the mission 🏁', newCard: 'New postcard!',
      leaveQ: 'Take a break?', leaveText: 'Your mission is saved. You can continue it later.', keep: 'Keep playing', leave: 'Take a break', settings: 'Settings', close: 'Back to the game',
      done: 'Mission completed!', doneText: 'Ho ho ho! Every present has arrived. Christmas is saved, thanks to you!', sLetters: 'Letters', sGifts: 'Presents', sRight: 'Correct', sWrong: 'Incorrect', sStars: 'Stars', sSolo: 'Without help', sScore: 'Score · best {n}', sBest: 'New best score!',
      again: 'Play again 🎄', change: 'Change game', toFind: '{n} more to find', albumText: 'Cities found: <b>{n}/{all}</b>', albumEmpty: 'Deliver presents to collect postcards from all over the world!',
      home: 'Home', zoomIn: 'Zoom in', zoomOut: 'Zoom out', recentre: 'Reset the map view', sound: 'Sound', music: 'Music', progress: 'Mission progress', tLetter: 'Letter', tGifts: 'Presents delivered', tRight: 'Correct answers', tWrong: 'Incorrect answers', tScore: 'Score',
    },
    el: {
      logo1: 'Ο Άγιος Βασίλης', logo2: 'στον Γύρο του Κόσμου', start: '▶ ΠΑΜΕ!', resume: 'Συνέχισε την αποστολή', album: 'Οι κάρτες μου',
      language: 'Γλώσσα', howOld: 'Πόσων χρονών είσαι;', years: '{n} ετών', letters: '{n} γράμματα', chooseMode: 'Πώς θέλεις να παίξεις;', chooseLevel: 'Διάλεξε επίπεδο',
      age1: 'Μικρό Ξωτικό', age2: 'Βοηθός του Άγιου Βασίλη', age3: 'Μεγάλος Εξερευνητής',
      modeClues: 'Γράμματα με στοιχεία', modeCluesAbout: 'Το γράμμα κρύβει στοιχεία. Βρες πού μένει το παιδί.',
      modeBlind: 'Μυστικός χάρτης', modeBlindAbout: 'Το γράμμα λέει το όνομα. Βρες το σε χάρτη χωρίς ονόματα!',
      learn: 'Μαθαίνω βήμα βήμα', learnAbout: 'Ξεκινάς με λίγες πόλεις. Όσο τις μαθαίνεις, ξεκλειδώνεις κι άλλες!', tLearn: 'Ξεκλείδωτες πόλεις', sLearn: 'Ξεκλείδωτες πόλεις',
      opened: 'Μπράβο! Ξεκλείδωσες: <b>{names}</b>', closed: 'Πάμε να θυμηθούμε καλύτερα όσες ξέρεις, και μετά ανοίγουμε πάλι καινούριες!', learnLeft: 'Γράμματα χωρίς λάθος μέχρι τις επόμενες πόλεις: <b>{n}</b>', learnAll: 'Ξεκλείδωσες όλες τις πόλεις!',
      where: 'Πού θα ταξιδέψουμε;', allWorld: 'Όλος ο κόσμος', allWorldAbout: 'Όλες οι χώρες', someWorld: 'Μόνο όσα ξέρω', someWorldAbout: 'Διάλεξε μία ή περισσότερες χώρες',
      placesCount: 'Χώρες: <b>{n}</b> · Πόλεις: <b>{cities}</b>.', placesNow: 'Εντάξει! Τώρα παίζουμε με: <b>{places}</b>', placesHint: 'Με μία χώρα ψάχνεις μόνο τις πόλεις της.',
      practice: 'Εξάσκηση', practiceAbout: 'Χωρίς βαθμούς και με κουμπί «Δείξε μου».',
      l1: 'Πολύ εύκολο', l2: 'Εύκολο', l3: 'Κανονικό', l4: 'Δύσκολο', l5: 'Εξερευνητής',
      c1: '2 ήπειροι, πολλή βοήθεια', c2: 'Λίγα μέρη ακόμα, λίγη βοήθεια', c3: 'Όλες οι ήπειροι, λιγότερη βοήθεια', c4: 'Πολλές επιλογές, χωρίς ονόματα στον χάρτη', c5: 'Χωρίς επιλογές: βρες το στον χάρτη!',
      b1: 'Βρες τη σωστή περιοχή, πολλή βοήθεια', b2: 'Βρες τη σωστή περιοχή, κάποια βοήθεια', b3: 'Βρες τη σωστή περιοχή, λιγότερη βοήθεια', b4: 'Πήγαινε κοντά στην πόλη, λίγη βοήθεια', b5: 'Πήγαινε πολύ κοντά. Μόνο για εξερευνητές!',
      back: '◀ Πίσω', play: 'Ξεκινάμε 🛷', continent: 'ήπειρος', country: 'χώρα', city: 'πόλη',
      dear: 'Αγαπημένε μου Άγιε Βασίλη,', name: 'Το όνομά μου είναι <b>{child}</b>.', love: 'Με αγάπη, <b>{child}</b>', northPole: 'Βόρειος Πόλος',
      clue: '🔎 Μαγικό στοιχείο', target: '🧭 Βρες στον χάρτη', starts: 'Αρχίζει από <b>{x}</b>.',
      step: 'Βήμα {n} από {all}:', askContinent: 'Σε ποια ήπειρο ζει το παιδί;', askCountry: 'Ποια χώρα είναι; ({place})', askCity: 'Ποια πόλη είναι; ({place})',
      youngContinent: 'Διάβασε το γράμμα και βρες την ήπειρο!', youngCountry: 'Διάβασε το γράμμα και βρες τη χώρα!', youngCity: 'Διάβασε το γράμμα και βρες την πόλη!',
      tip: '💡 Θέλω βοήθεια', orBonus: '(χωρίς: +{n})', solo: '+{n} χωρίς βοήθεια!',
      useBoth: 'Πάτησε ένα κουμπί ή τον χάρτη.', useMap: 'Πάτησε πάνω στον χάρτη!', useDots: 'Πάτησε τη σωστή χρυσή κουκκίδα ή την περιοχή της!', useBlind: 'Πάτησε στο σημείο που πιστεύεις ότι είναι. Μεγάλωσε τον χάρτη με το ➕.',
      useArea: 'Πάτησε τη χρωματιστή περιοχή όπου είναι η πόλη. Μεγάλωσε τον χάρτη με το ➕.', rightArea: '👏 Σωστή περιοχή!', realMap: 'Πραγματικός χάρτης', drawnMap: 'Ζωγραφιστός χάρτης',
      showMe: '👀 Δείξε μου', listen: 'Διάβασέ το μου', noVoice: 'Αυτή η συσκευή δεν έχει ελληνική φωνή.',
      level: 'Επίπεδο', nowPlaying: 'Τώρα παίζεις <b>Επίπεδο {n}: {name}</b>.',
      praise: ['Μπράβο!', 'Τέλεια!', 'Το βρήκες!', 'Φανταστικά!', 'Χο χο χο! Ναι!'], cheer: ['Καλή προσπάθεια!', 'Σχεδόν!', 'Συνέχισε!', 'Μπορείς!'],
      right: '<b>{praise}</b> {place}! {points} {fact}', points: '+{n} βαθμοί',
      wrong: '{cheer} Εδώ είναι: <b>{place}</b>. Ψάξε <b>{dir}</b>.',
      hot: '🔥 Πολύ κοντά!', warm: '🙂 Ζεσταίνεσαι!', cold: '❄️ Κρύο ακόμα!', blindFar: '{temp} Πήγαινε περίπου <b>{km} χλμ. {dir}</b>.', blindYoung: '{temp} Ψάξε <b>{dir}</b>.', near: 'Εδώ είναι: <b>{place}</b>.',
      tapDots: 'Πάτησε μια περιοχή με <b>χρυσή κουκκίδα</b>. Μεγάλωσε τον χάρτη με το ➕.', otherContinent: 'Αυτό είναι αλλού: {place}. Τώρα ψάχνουμε εδώ: <b>{now}</b>!', otherCountry: 'Εδώ είναι: <b>{place}</b>. Ψάξε μέσα στη χώρα: <b>{now}</b>!',
      sea: 'Πλατς! Εδώ είναι θάλασσα. Ψάξε μέσα στη χώρα: <b>{now}</b>!', notChoice: 'Εδώ είναι: <b>{place}</b>. Διάλεξε κάτι από τα φωτεινά!',
      dirs: ['ανατολικά', 'βορειοανατολικά', 'βόρεια', 'βορειοδυτικά', 'δυτικά', 'νοτιοδυτικά', 'νότια', 'νοτιοανατολικά'],
      arrows: ['δεξιά ➡️', 'πάνω και δεξιά ↗️', 'πάνω ⬆️', 'πάνω και αριστερά ↖️', 'αριστερά ⬅️', 'κάτω και αριστερά ↙️', 'κάτω ⬇️', 'κάτω και δεξιά ↘️'],
      delivered: 'Το δώρο έφτασε! 🎁', forChild: 'Για: {child}', didYouKnow: 'Το ήξερες;', next: 'Επόμενο γράμμα ✉️', finish: 'Τέλος αποστολής 🏁', newCard: 'Νέα κάρτα!',
      leaveQ: 'Διάλειμμα;', leaveText: 'Η αποστολή σου αποθηκεύτηκε. Μπορείς να τη συνεχίσεις αργότερα.', keep: 'Συνεχίζω', leave: 'Διάλειμμα', settings: 'Ρυθμίσεις', close: 'Πίσω στο παιχνίδι',
      done: 'Η αποστολή ολοκληρώθηκε!', doneText: 'Χο χο χο! Όλα τα δώρα έφτασαν. Χάρη σε σένα, τα Χριστούγεννα σώθηκαν!', sLetters: 'Γράμματα', sGifts: 'Δώρα', sRight: 'Σωστά', sWrong: 'Λάθος', sStars: 'Αστέρια', sSolo: 'Χωρίς βοήθεια', sScore: 'Βαθμοί · ρεκόρ {n}', sBest: 'Νέο ρεκόρ!',
      again: 'Παίξε ξανά 🎄', change: 'Άλλαξε παιχνίδι', toFind: 'Άλλες {n} να βρεις', albumText: 'Πόλεις που βρήκες: <b>{n}/{all}</b>', albumEmpty: 'Παράδωσε δώρα για να μαζέψεις κάρτες από όλο τον κόσμο!',
      home: 'Αρχική', zoomIn: 'Μεγέθυνση', zoomOut: 'Σμίκρυνση', recentre: 'Επαναφορά χάρτη', sound: 'Ήχος', music: 'Μουσική', progress: 'Πρόοδος αποστολής', tLetter: 'Γράμμα', tGifts: 'Δώρα που παραδόθηκαν', tRight: 'Σωστές απαντήσεις', tWrong: 'Λάθος απαντήσεις', tScore: 'Βαθμοί',
    },
  };

  let lang = 'en', regions = {};
  const get = key => TEXT[lang]?.[key] ?? TEXT.en[key] ?? key;
  window.I18N = {
    LANGS,
    TEXT,
    get lang() { return lang; },
    set lang(v) {
      lang = LANGS[v] ? v : 'en';
      document.documentElement.lang = lang;
      try { regions = new Intl.DisplayNames([lang], { type: 'region' }); } catch { regions = null; }
    },
    // First visit: follow the browser's languages, otherwise English.
    detect: () => (navigator.languages || [navigator.language]).map(l => l.slice(0, 2)).find(l => LANGS[l]) || 'en',
    t: (key, vars = {}) => typeof get(key) === 'string' ? get(key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '') : get(key),
    pick: obj => obj[lang] ?? obj.en,
    // Localised place names. `country` is only needed for cities.
    continent: n => window.CONTINENTS[n][lang] || n,
    country(n) {
      const known = window.COUNTRIES[n], code = window.WORLD_MAP.find(c => c.name === n)?.code;
      if (lang === 'en') return n;
      return known?.[lang] || (code && regions?.of(code)) || n;
    },
    city: c => c[lang] || c.name,
  };
})();
