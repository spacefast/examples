// Everything the site shows lives here, so the whole portfolio updates from one
// place. Swap a name, a series, or a photo seed and the pages follow.

export const studio = {
  name: 'Eliot Vance',
  role: 'Landscape and travel photographer',
  // Where he's based / works out of — shown in the hero and footer.
  base: 'Reykjavík & Portland, Oregon',
  email: 'hello@eliotvance.com',
  instagram: 'eliot.vance',
  instagramUrl: 'https://instagram.com/eliot.vance',
  // A one-line intro used under the work index.
  intro:
    'Ten years of landscape and portrait work across the North Atlantic and the American West, shot on 4x5 and medium-format film.',
} as const;

export type Photo = {
  // picsum seed → a stable, real image. Grayscale flag is honored for the B&W series.
  seed: string;
  alt: string;
  // Optional caption shown in the lightbox and under featured frames.
  caption?: string;
  // 'tall' frames get extra height in the masonry to vary the rhythm.
  shape?: 'tall' | 'wide';
};

export type Series = {
  slug: string;
  title: string;
  place: string;
  year: string;
  // Short blurb shown on the series page and the work index card.
  blurb: string;
  // The cover image for the work-index grid.
  cover: { seed: string; alt: string };
  grayscale?: boolean;
  photos: Photo[];
};

export const series: Series[] = [
  {
    slug: 'iceland',
    title: 'The Cold Coast',
    place: 'Iceland',
    year: '2024',
    blurb:
      'Eleven days on the ring road in shoulder season, shot on a 4x5 field camera and a Mamiya 7.',
    cover: {
      seed: 'eliot-vance-iceland-cover',
      alt: 'A misty volcanic mountain rising out of low cloud in the Icelandic highlands',
    },
    photos: [
      {
        seed: 'eliot-vance-iceland-1',
        alt: 'A black-sand valley with a single ribbon of river under flat grey light',
        caption: 'Þórsmörk, first light, Iceland, 2024',
        shape: 'wide',
      },
      {
        seed: 'eliot-vance-iceland-2',
        alt: 'A waterfall pouring off a moss-green cliff into mist',
        caption: 'Seljalandsfoss',
      },
      {
        seed: 'eliot-vance-iceland-3',
        alt: 'A lone red-roofed farmhouse beneath an enormous snow-streaked mountain',
        caption: 'Highland farm, south Iceland',
        shape: 'tall',
      },
      {
        seed: 'eliot-vance-iceland-4',
        alt: 'Glacial ice stranded on black volcanic sand at dusk',
        caption: 'Diamond Beach, low tide',
      },
      {
        seed: 'eliot-vance-iceland-5',
        alt: 'Steam rising from a geothermal field into a slate-coloured sky',
        caption: 'Hverir geothermal field',
        shape: 'wide',
      },
      {
        seed: 'eliot-vance-iceland-6',
        alt: 'A narrow fjord road vanishing into fog between two dark headlands',
        caption: 'Road to Seyðisfjörður',
      },
      {
        seed: 'eliot-vance-iceland-7',
        alt: 'A flock of birds wheeling over a grey sea below basalt cliffs',
        caption: 'Látrabjarg cliffs',
        shape: 'tall',
      },
      {
        seed: 'eliot-vance-iceland-8',
        alt: 'Snow blowing across an empty highland pass at golden hour',
        caption: 'Kjölur highland pass',
      },
    ],
  },
  {
    slug: 'coastline',
    title: 'Long Exposure',
    place: 'Oregon Coast',
    year: '2023',
    blurb:
      'A winter along Highway 101 between Astoria and Bandon. Sea stacks, rain breaks, and low tide.',
    cover: {
      seed: 'eliot-vance-coast-cover',
      alt: 'Sea stacks silhouetted against a glowing golden-hour sky on the Oregon coast',
    },
    photos: [
      {
        seed: 'eliot-vance-coast-1',
        alt: 'Tall sea stacks catching the last orange light above a wet beach',
        caption: 'Bandon, Oregon, 2023',
        shape: 'wide',
      },
      {
        seed: 'eliot-vance-coast-2',
        alt: 'A long-exposure surf smoothing into mist around a dark rock',
        caption: 'Cape Kiwanda, two minutes at f/16',
        shape: 'tall',
      },
      {
        seed: 'eliot-vance-coast-3',
        alt: 'A lighthouse on a headland half-swallowed by incoming fog',
        caption: 'Heceta Head in fog',
      },
      {
        seed: 'eliot-vance-coast-4',
        alt: 'Sunlight breaking through cloud onto a wide empty beach',
        caption: 'Manzanita beach',
        shape: 'wide',
      },
      {
        seed: 'eliot-vance-coast-5',
        alt: 'Wet sand mirroring a pink and amber sky at sunset',
        caption: 'Cannon Beach, low tide',
      },
      {
        seed: 'eliot-vance-coast-6',
        alt: 'A weathered headland of layered rock dropping into the surf',
        caption: 'Shore Acres after storm',
        shape: 'tall',
      },
      {
        seed: 'eliot-vance-coast-7',
        alt: 'Silhouetted figures small against towering golden-hour cliffs',
        caption: 'Samuel H. Boardman corridor',
      },
      {
        seed: 'eliot-vance-coast-8',
        alt: 'A calm cove glowing amber as the sun drops below the horizon',
        caption: 'Brookings cove, dusk',
        shape: 'wide',
      },
    ],
  },
  {
    slug: 'portraits',
    title: 'In Studio',
    place: 'Black & White',
    year: '2022–2024',
    blurb:
      'Portraits of guides, fishers, and farmers made in a north-light Portland studio on Tri-X film.',
    grayscale: true,
    cover: {
      seed: 'eliot-vance-portrait-cover',
      alt: 'A black-and-white studio portrait of a weathered face lit by a single window',
    },
    photos: [
      {
        seed: 'eliot-vance-portrait-1',
        alt: 'A black-and-white portrait of an older fisherman in a wool sweater',
        caption: 'Gunnar, harbourmaster, Höfn',
        shape: 'tall',
      },
      {
        seed: 'eliot-vance-portrait-2',
        alt: 'A close black-and-white portrait of a young woman looking off-camera',
        caption: 'Salka, glacier guide',
      },
      {
        seed: 'eliot-vance-portrait-3',
        alt: 'A black-and-white half-light portrait of a man with a deeply lined face',
        caption: 'Portrait in north light',
        shape: 'tall',
      },
      {
        seed: 'eliot-vance-portrait-4',
        alt: 'A black-and-white portrait of hands holding a coil of rope',
        caption: 'Coiled line',
      },
      {
        seed: 'eliot-vance-portrait-5',
        alt: 'A soft black-and-white portrait of a child against a plain backdrop',
        caption: 'Untitled, Tri-X',
      },
      {
        seed: 'eliot-vance-portrait-6',
        alt: 'A black-and-white profile of a woman with windblown hair',
        caption: 'Profile, Portland',
        shape: 'tall',
      },
    ],
  },
  {
    slug: 'dunes',
    title: 'From Above',
    place: 'Desert Aerials',
    year: '2023',
    blurb:
      'One week shooting straight down over desert dune fields in the American Southwest from a small plane.',
    cover: {
      seed: 'eliot-vance-dunes-cover',
      alt: 'A minimalist aerial of rippling desert dunes with a single curving shadow line',
    },
    photos: [
      {
        seed: 'eliot-vance-dunes-1',
        alt: 'A near-abstract aerial of wind-rippled sand dividing light and shadow',
        caption: 'White Sands at 1,200 feet, New Mexico, 2023',
        shape: 'wide',
      },
      {
        seed: 'eliot-vance-dunes-2',
        alt: 'An overhead view of a lone curving dune ridge casting a long shadow',
        caption: 'Single dune ridge, late afternoon',
      },
      {
        seed: 'eliot-vance-dunes-3',
        alt: 'A pattern of overlapping dune crests like brushstrokes from above',
        caption: 'Great Sand Dunes',
        shape: 'tall',
      },
      {
        seed: 'eliot-vance-dunes-4',
        alt: 'A minimalist aerial of pale sand meeting a dark dry riverbed',
        caption: 'Dry wash',
      },
      {
        seed: 'eliot-vance-dunes-5',
        alt: 'Tiny vehicle tracks crossing an immense field of dunes',
        caption: 'Vehicle tracks across dunes',
        shape: 'wide',
      },
      {
        seed: 'eliot-vance-dunes-6',
        alt: 'An overhead study of soft dune curves in warm late light',
        caption: 'Last pass before sunset',
      },
    ],
  },
];

export const about = {
  headshot: {
    seed: 'eliot-vance-headshot',
    alt: 'A portrait of photographer Eliot Vance standing in a wool coat on a foggy coast',
  },
  // Paragraphs of bio, in his own voice.
  bio: [
    "I'm a landscape and travel photographer working between Reykjavík and Portland, Oregon. I trained as a cartographer before picking up a camera.",
    'Most of my work is shot on film: a 4x5 field camera when weather slows down, and a Mamiya 7 in cold conditions. Prints are made to order on archival cotton rag.',
  ],
};

export const prints = {
  blurb:
    'Open-edition archival prints on cotton rag paper, unframed and shipped flat.',
  options: [
    { size: '8 × 10″', price: '$45', note: 'Unframed, archival cotton rag.' },
    { size: '16 × 20″', price: '$120', note: 'Unframed, signed on the back.' },
    { size: '24 × 36″', price: '$280', note: 'Unframed, signed on the back. Ships flat.' },
  ],
};
