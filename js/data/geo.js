// Geographical database. To add a city: append to a country's `cities`.
// To add a playable country: add an entry to COUNTRIES (name must match world-map.js) and letters in letters.js.
// lat/lon are WGS84 degrees. `label` is where the city name sits relative to its dot: r, l, t, b.
// bbox is [west, south, east, north].

window.CONTINENTS = {
  'Europe':        { at: [15, 52],   bbox: [-12, 34, 42, 70],    color: '#ffb3c1', icon: '🏰', fact: 'Europe has many countries close together.' },
  'Asia':          { at: [92, 46],   bbox: [42, -8, 150, 66],    color: '#ffd97a', icon: '🐼', fact: 'Asia is the biggest continent on Earth.' },
  'Africa':        { at: [19, 7],    bbox: [-19, -36, 52, 38],   color: '#ffb37a', icon: '🦁', fact: 'Africa has the Sahara, the largest hot desert.' },
  'North America': { at: [-102, 47], bbox: [-168, 8, -52, 74],   color: '#a8d8a0', icon: '🦅', fact: 'North America reaches from the icy Arctic to warm Panama.' },
  'South America': { at: [-60, -15], bbox: [-84, -56, -34, 13],  color: '#9be3c9', icon: '🦜', fact: 'South America is home to most of the Amazon rainforest.' },
  'Oceania':       { at: [134, -25], bbox: [110, -47, 180, 0],   color: '#c9b6f2', icon: '🦘', fact: 'Oceania is made of Australia and thousands of islands.' },
  'Antarctica':    { at: [20, -76],  bbox: [-180, -82, 180, -58], color: '#f2f7ff', icon: '🐧', fact: 'Antarctica is covered in ice, and penguins live there.' },
};

// Extra countries offered as choices, most familiar first.
window.OTHER_COUNTRIES = {
  'Europe': ['Italy', 'France', 'Spain', 'United Kingdom', 'Germany', 'Norway', 'Poland', 'Sweden', 'Portugal', 'Romania'],
  'Asia': ['China', 'India', 'Thailand', 'Mongolia', 'Indonesia', 'Saudi Arabia', 'South Korea', 'Vietnam', 'Iran', 'Kazakhstan'],
  'South America': ['Argentina', 'Peru', 'Colombia', 'Chile', 'Venezuela', 'Bolivia', 'Ecuador', 'Paraguay', 'Uruguay', 'Guyana'],
};

const city = (name, lat, lon, label = 'r', extra = {}) => ({ name, lat, lon, label, ...extra });

window.COUNTRIES = {
  'Greece': {
    continent: 'Europe',
    fact: 'Greece has thousands of islands!',
    bbox: [19.4, 34.7, 28.4, 41.9],
    continentClue: { easy: 'I live on the same continent as Italy, France and Spain.', hard: 'My continent lies north of Africa, across the Mediterranean Sea.' },
    clue: { easy: 'My country has many sunny islands and a blue and white flag.', hard: 'Long, long ago, the very first Olympic Games were held in my country.' },
    cities: [
      city('Athens', 37.9838, 23.7275, 'r', {
        clue: { easy: 'My city is the capital. The famous Parthenon temple is here!', hard: 'From my window I can see the Acropolis.' },
        fact: 'Athens is the capital of Greece. The first modern Olympic Games were held here in 1896!',
        more: 'The Parthenon, on the hill of the Acropolis, was built almost 2,500 years ago.' }),
      city('Thessaloniki', 40.6401, 22.9444, 't', {
        clue: { easy: 'My city is in the north of Greece and has a White Tower by the sea.', hard: 'We like to walk past the White Tower on our waterfront.' },
        fact: "Thessaloniki is Greece's second largest city. Its symbol is the White Tower!",
        more: 'It was founded around 315 BC and named after a half-sister of Alexander the Great.' }),
      city('Heraklion', 35.3387, 25.1442, 'b', {
        clue: { easy: "My city is on Crete, the big island at the bottom of Greece. It's the island's biggest city!", hard: 'The ancient palace of Knossos is right next to my city.' },
        fact: 'Heraklion is located on the island of Crete, in Greece. Crete is the largest Greek island!',
        more: 'Nearby Knossos was the centre of the Minoan civilisation, about 4,000 years ago.' }),
      city('Patras', 38.2466, 21.7346, 'l'),
      city('Rhodes', 36.4349, 28.2176, 'b'),
      city('Ioannina', 39.6650, 20.8537, 't'),
      city('Kalamata', 37.0389, 22.1142, 'l'),
      city('Volos', 39.3622, 22.9420, 'r'),
      city('Alexandroupoli', 40.8457, 25.8739, 't'),
      city('Corfu', 39.6243, 19.9217, 'l'),
    ],
  },
  'Japan': {
    continent: 'Asia',
    fact: 'Japan is a long chain of islands.',
    bbox: [127, 26, 146.5, 45.8],
    continentClue: { easy: 'I live on the biggest continent in the whole world!', hard: 'The highest mountain on Earth is on my continent.' },
    clue: { easy: 'My country is made of islands. We love sushi and Mount Fuji!', hard: 'People call my country the Land of the Rising Sun.' },
    cities: [
      city('Tokyo', 35.6762, 139.6503, 'r', {
        clue: { easy: 'My city is the capital of Japan. It is huge!', hard: 'My giant city on the east coast has a very tall tower called the Skytree.' },
        fact: 'Tokyo is the capital of Japan and one of the largest cities in the world!',
        more: 'The Tokyo Skytree is 634 metres tall.' }),
      city('Kyoto', 35.0116, 135.7681, 't', {
        clue: { easy: 'My city is full of old temples, and one of them is golden!', hard: "My city was Japan's capital for more than 1,000 years." },
        fact: 'Kyoto was the capital of Japan for more than 1,000 years and has over a thousand temples!',
        more: 'The famous Golden Pavilion is covered in real gold leaf.' }),
      city('Sapporo', 43.0618, 141.3545, 'r', {
        clue: { easy: 'My city is on Hokkaido, the snowy island at the top of Japan.', hard: 'Every winter my city holds a giant Snow Festival.' },
        fact: 'Sapporo is on the island of Hokkaido and is famous for its Snow Festival with giant snow sculptures!',
        more: 'Sapporo hosted the Winter Olympic Games in 1972.' }),
      city('Osaka', 34.6937, 135.5023, 'b'),
      city('Hiroshima', 34.3853, 132.4553, 't'),
      city('Nagasaki', 32.7503, 129.8777, 'l'),
      city('Fukuoka', 33.5904, 130.4017, 'l'),
      city('Sendai', 38.2682, 140.8694, 'r'),
      city('Naha', 26.2124, 127.6809, 'r'),
    ],
  },
  'Brazil': {
    continent: 'South America',
    fact: 'Brazil is the largest country in South America.',
    bbox: [-72, -33, -35, 4],
    continentClue: { easy: 'My continent is just below North America. It is shaped a bit like an ice-cream cone!', hard: 'The Andes, the longest mountain range on land, run along my continent.' },
    clue: { easy: 'My country is the biggest one in South America, and we love football!', hard: 'A very large part of the Amazon rainforest grows in my country.' },
    cities: [
      city('Rio de Janeiro', -22.9068, -43.1729, 'r', {
        clue: { easy: 'A giant statue on a mountain watches over my city by the sea.', hard: 'My city has Sugarloaf Mountain and one of the most famous carnivals in the world.' },
        fact: 'Rio de Janeiro is famous for the statue of Christ the Redeemer, high up on Corcovado mountain!',
        more: 'The statue is 30 metres tall, not counting its base.' }),
      city('Manaus', -3.1190, -60.0217, 't', {
        clue: { easy: 'My city is deep inside the Amazon rainforest.', hard: 'Near my city, a dark river and a sandy river flow side by side.' },
        fact: 'Manaus is in the middle of the Amazon rainforest. Nearby, two rivers of different colours flow side by side!',
        more: 'Few roads reach Manaus, so many things arrive by boat or plane.' }),
      city('Brasília', -15.7939, -47.8828, 't', {
        clue: { easy: 'My city is the capital of Brazil.', hard: 'My city was planned and built in just a few years. From above it looks like an airplane!' },
        fact: 'Brasília is the capital of Brazil. It was specially built and became the capital in 1960!',
        more: 'Seen from above, the city plan looks like an airplane or a bird.' }),
      city('São Paulo', -23.5505, -46.6333, 'l'),
      city('Salvador', -12.9777, -38.5016, 'r'),
      city('Recife', -8.0476, -34.8770, 'r'),
      city('Porto Alegre', -30.0346, -51.2177, 'l'),
      city('Fortaleza', -3.7319, -38.5267, 'r'),
      city('Belém', -1.4558, -48.4902, 't'),
    ],
  },
};
