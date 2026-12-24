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
