// Children who write to Santa (each `city` must be a destination in geo.js) and the messages they send.
window.LETTERS = [
  ['Maria', 'Μαρία', 'Greece', 'Heraklion'], ['Nikos', 'Νίκος', 'Greece', 'Athens'], ['Eleni', 'Ελένη', 'Greece', 'Thessaloniki'],
  ['Yuki', 'Γιούκι', 'Japan', 'Tokyo'], ['Haruto', 'Χαρούτο', 'Japan', 'Kyoto'], ['Sakura', 'Σακούρα', 'Japan', 'Sapporo'],
  ['Lucas', 'Λούκας', 'Brazil', 'Rio de Janeiro'], ['Sofia', 'Σοφία', 'Brazil', 'Manaus'], ['Pedro', 'Πέδρο', 'Brazil', 'Brasília'],
  ['Giulia', 'Τζούλια', 'Italy', 'Rome'], ['Camille', 'Καμίλ', 'France', 'Paris'], ['Pablo', 'Πάμπλο', 'Spain', 'Barcelona'], ['Oliver', 'Όλιβερ', 'United Kingdom', 'London'],
  ['Mei', 'Μέι', 'China', 'Beijing'], ['Priya', 'Πρίγια', 'India', 'Agra'],
  ['Omar', 'Ομάρ', 'Egypt', 'Cairo'], ['Amani', 'Αμάνι', 'Kenya', 'Nairobi'], ['Thandi', 'Τάντι', 'South Africa', 'Cape Town'],
  ['Emma', 'Έμμα', 'United States', 'New York'], ['Noah', 'Νόα', 'Canada', 'Toronto'], ['Diego', 'Ντιέγκο', 'Mexico', 'Mexico City'],
  ['Mateo', 'Ματέο', 'Argentina', 'Buenos Aires'], ['Lucía', 'Λουσία', 'Peru', 'Cusco'], ['Jack', 'Τζακ', 'Australia', 'Sydney'],
].map(([en, el, country, city]) => ({ child: { en, el }, country, city }));

// Written so that they suit any child, in both languages.
window.MESSAGES = [
  { en: 'I have been very good this year! I cannot wait for Christmas and my presents.', el: 'Φέτος τα πήγα πολύ καλά! Ανυπομονώ για τα Χριστούγεννα και τα δώρα μου.' },
  { en: 'I helped bake Christmas cookies. Could you bring me a red bicycle, please?', el: 'Βοήθησα να φτιάξουμε χριστουγεννιάτικα μπισκότα. Μου φέρνεις ένα κόκκινο ποδήλατο;' },
  { en: 'I shared my toys with my friends. I would love a box of paints!', el: 'Μοιράστηκα τα παιχνίδια μου με τους φίλους μου. Θα ήθελα πολύ ένα κουτί μπογιές!' },
  { en: 'I practised music every day. I wish for a fluffy teddy bear!', el: 'Έκανα μουσική κάθε μέρα. Εύχομαι να μου φέρεις ένα αφράτο αρκουδάκι!' },
  { en: 'I kept my room tidy (almost always!). Please bring me a kite.', el: 'Κρατούσα το δωμάτιό μου τακτοποιημένο (σχεδόν πάντα!). Φέρε μου έναν χαρταετό.' },
  { en: 'I drew a picture that looks just like you! May I have some ice skates?', el: 'Έκανα μια ζωγραφιά που σου μοιάζει πολύ! Μπορώ να έχω παγοπέδιλα;' },
  { en: 'I learned to tie my shoes all by myself! Could I have a toy train?', el: 'Έμαθα να δένω τα κορδόνια μου χωρίς βοήθεια! Θα μου φέρεις ένα τρενάκι;' },
  { en: 'I looked after our plants all year. I dream of a book about animals.', el: 'Φρόντιζα τα φυτά μας όλο τον χρόνο. Ονειρεύομαι ένα βιβλίο με ζώα.' },
];

// Mystery map: the letter says where the child lives. One sentence for the city, the country and the continent.
window.HOME_LINES = [
  { en: ['I live in {x}.', 'My city is in {x}.', 'My country is in {x}.'], el: ['Μένω {x}.', 'Η πόλη μου είναι {x}.', 'Η χώρα μου βρίσκεται {x}.'] },
  { en: ['My home is in {x}.', 'To find my city, fly to {x}.', 'You will see my country in {x}.'], el: ['Το σπίτι μου είναι {x}.', 'Για να βρεις την πόλη μου, πέτα {x}.', 'Τη χώρα μου θα τη δεις {x}.'] },
  { en: ['Please bring my present to {x}.', 'It is a city in {x}.', 'My country is in {x}, so follow the stars!'], el: ['Φέρε το δώρο μου {x}.', 'Είναι μια πόλη {x}.', 'Η χώρα μου είναι {x}, ακολούθησε τα αστέρια!'] },
];
// How a place name looks inside those sentences, where it differs from the name itself.
window.IN_PLACE = {
  en: { 'United Kingdom': 'the United Kingdom', 'United States': 'the United States' },
  el: {
    Europe: 'στην Ευρώπη', Asia: 'στην Ασία', Africa: 'στην Αφρική', 'North America': 'στη Βόρεια Αμερική', 'South America': 'στη Νότια Αμερική', Oceania: 'στην Ωκεανία',
    Greece: 'στην Ελλάδα', Italy: 'στην Ιταλία', France: 'στη Γαλλία', Spain: 'στην Ισπανία', 'United Kingdom': 'στο Ηνωμένο Βασίλειο', Japan: 'στην Ιαπωνία', China: 'στην Κίνα', India: 'στην Ινδία',
    Egypt: 'στην Αίγυπτο', Kenya: 'στην Κένυα', 'South Africa': 'στη Νότια Αφρική', 'United States': 'στις Ηνωμένες Πολιτείες', Canada: 'στον Καναδά', Mexico: 'στο Μεξικό',
    Brazil: 'στη Βραζιλία', Argentina: 'στην Αργεντινή', Peru: 'στο Περού', Australia: 'στην Αυστραλία', 'New Zealand': 'στη Νέα Ζηλανδία',
    Heraklion: 'στο Ηράκλειο', Athens: 'στην Αθήνα', Thessaloniki: 'στη Θεσσαλονίκη', Rome: 'στη Ρώμη', Paris: 'στο Παρίσι', Barcelona: 'στη Βαρκελώνη', London: 'στο Λονδίνο',
    Tokyo: 'στο Τόκιο', Kyoto: 'στο Κιότο', Sapporo: 'στο Σαπόρο', Beijing: 'στο Πεκίνο', Agra: 'στην Άγκρα', Cairo: 'στο Κάιρο', Nairobi: 'στο Ναϊρόμπι', 'Cape Town': 'στο Κέιπ Τάουν',
    'New York': 'στη Νέα Υόρκη', Toronto: 'στο Τορόντο', 'Mexico City': 'στην Πόλη του Μεξικού', 'Rio de Janeiro': 'στο Ρίο ντε Τζανέιρο', Manaus: 'στο Μανάους', 'Brasília': 'στην Μπραζίλια',
    'Buenos Aires': 'στο Μπουένος Άιρες', Cusco: 'στο Κούσκο', Sydney: 'στο Σίδνεϊ',
  },
};
