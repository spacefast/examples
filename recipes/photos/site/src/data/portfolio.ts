// Everything the site shows lives here. Swap a name, a series or a photo and the pages follow.

export const studio = {
  name: 'Eliot Vance',
  role: 'Landscape and travel photographer',
  base: 'Reykjavík & Portland, Oregon',
  email: 'hello@example.com',
};

export type Photo = {
  id: string; // Unsplash photo ID. See `src` below to use your own files.
  w: number;
  h: number;
  tone: string; // A colour picked from the photo. It becomes the page around it.
  alt: string;
  caption: string;
  focus?: string; // Which part to keep when a screen crops the photo.
};

export type Series = {
  slug: string;
  title: string;
  place: string;
  year: string;
  blurb: string;
  photos: Photo[]; // The first one leads the series on the home page.
};

export const src = (photo: Photo, width: number) =>
  `https://images.unsplash.com/${photo.id}?auto=format&fit=max&w=${width}&q=80`;
export const srcset = (photo: Photo) =>
  [640, 1080, 1600, 2400].map((width) => `${src(photo, width)} ${width}w`).join(', ');

// Black or white text, whichever reads better on the photo's colour.
export function textOn(tone: string) {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const v = parseInt(tone.slice(at, at + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#ffffff';
}

export const series: Series[] = [
  {
    slug: 'iceland',
    title: 'The Cold Coast',
    place: 'Iceland',
    year: '2024',
    blurb: 'Eleven days on the ring road in shoulder season, shot on a 4x5 field camera and a Mamiya 7.',
    photos: [
      { id: 'photo-1500043357865-c6b8827edf10', w: 6000, h: 4000, tone: '#c3cad0', alt: 'Surf curving along a black sand beach below low cloud and a flat-topped cliff', caption: 'Black sand beach, Vík', focus: '40% 50%' },
      { id: 'photo-1702712561802-6847c16c3c83', w: 4000, h: 6000, tone: '#3a4539', alt: 'A tall waterfall dropping off a mossy green cliff into mist', caption: 'Seljalandsfoss' },
      { id: 'photo-1710179337706-f5e304f7740a', w: 6000, h: 4000, tone: '#d8e1d9', alt: 'A small red farmhouse on green grass by the water, snow-streaked mountains behind', caption: 'Farm across the fjord' },
      { id: 'photo-1648116119723-3407f2c11568', w: 5184, h: 3456, tone: '#b8cce7', alt: 'Chunks of clear glacial ice scattered on black sand beside breaking waves', caption: 'Diamond Beach, low tide' },
      { id: 'photo-1653506417602-efceb248ec7b', w: 4608, h: 3456, tone: '#6b4433', alt: 'Steam drifting over rust-coloured ground under a heavy grey sky', caption: 'Hverir geothermal field' },
      { id: 'photo-1683668608403-bdac56a8abaa', w: 5835, h: 3890, tone: '#a9abad', alt: 'An empty road winding between ochre slopes toward a hazy mountain', caption: 'Coast road in cloud' },
      { id: 'photo-1498008122250-bcb854c8462d', w: 5472, h: 3648, tone: '#2a2b2e', alt: 'A white house with a dark red roof beneath a black volcanic peak and storm cloud', caption: 'House at Arnarstapi' },
      { id: 'photo-1612142786931-0e069c20ffda', w: 6000, h: 4000, tone: '#1e2a45', alt: 'Jagged mountains above grassy black dunes and a strip of sea at dusk', caption: 'Vestrahorn from Stokksnes' },
    ],
  },
  {
    slug: 'coastline',
    title: 'Long Exposure',
    place: 'Oregon Coast',
    year: '2023',
    blurb: 'A winter along Highway 101 between Astoria and Bandon. Sea stacks, rain breaks, and low tide.',
    photos: [
      { id: 'photo-1504112931226-ee8aa9fefae1', w: 5847, h: 3898, tone: '#b9cbd6', alt: 'Haystack Rock mirrored in wet sand with mist at its base and two people far off', caption: 'Cannon Beach, low tide', focus: '38% 50%' },
      { id: 'photo-1572968297391-de8e6455209f', w: 4085, h: 6128, tone: '#dccdab', alt: 'Two pointed sea stacks in shallow surf under a pale yellow evening sky', caption: 'Bandon at dusk' },
      { id: 'photo-1638990590633-f67f3a8dbed5', w: 5125, h: 3417, tone: '#f1f1f1', alt: 'A white lighthouse on a brown grassy headland above rough water', caption: 'Yaquina Head' },
      { id: 'photo-1698874036168-86f928fba630', w: 3456, h: 2304, tone: '#d3cac0', alt: 'A rocky cove fading into fog, brown rock in the foreground', caption: 'Cove in fog' },
      { id: 'photo-1519508893192-5ff65c6ba2a7', w: 3888, h: 5184, tone: '#26332f', alt: 'White water churning through a narrow gap between fir-topped cliffs', caption: 'Samuel H. Boardman corridor' },
      { id: 'photo-1601699233172-1bb3354b845b', w: 3994, h: 2668, tone: '#1f4149', alt: 'A dark headland catching the last red light above a teal sea', caption: 'Headland, last light' },
      { id: 'photo-1623218492005-c015cfb0d8cc', w: 6240, h: 4160, tone: '#b7b1aa', alt: 'Dark rock islands in a flat grey sea with others half hidden by fog behind', caption: 'Sea stacks, morning fog' },
      { id: 'photo-1572968317339-9341015b6098', w: 6222, h: 4148, tone: '#f8cfae', alt: 'The sun touching a line of waves, its reflection running down wet sand', caption: 'Bandon, sunset' },
    ],
  },
  {
    slug: 'portraits',
    title: 'In Studio',
    place: 'Black & White',
    year: '2022 to 2024',
    blurb: 'Portraits made in a north-light Portland studio on Tri-X film.',
    photos: [
      { id: 'photo-1642290687545-8ab7e6002472', w: 3508, h: 3150, tone: '#242424', alt: 'Black-and-white portrait of a woman with wavy hair looking back over her shoulder', caption: 'Untitled, Tri-X', focus: '62% 40%' },
      { id: 'photo-1728932976150-7e81ef17e734', w: 4016, h: 6016, tone: '#5a5a5a', alt: 'Black-and-white portrait of an old man in a buttoned dark shirt', caption: 'Portrait in north light' },
      { id: 'photo-1624382251956-680c717ca9eb', w: 4594, h: 8528, tone: '#8e8e8e', alt: 'Black-and-white photo of arms holding a thick coil of rope', caption: 'Coiled line' },
      { id: 'photo-1622038012495-ef45f24b2fe9', w: 3600, h: 2700, tone: '#333333', alt: 'Black-and-white close portrait of a man with a long wiry beard', caption: 'Close portrait' },
      { id: 'photo-1660251406411-589fa0b05604', w: 4160, h: 6240, tone: '#101010', alt: 'Black-and-white profile of a woman with long dark hair against black', caption: 'Profile, window light' },
      { id: 'photo-1567186937675-a5131c8a89ea', w: 4000, h: 6000, tone: '#f1f1f1', alt: 'Black-and-white profile of a bearded man in a hooded jacket against white', caption: 'Profile, Portland' },
    ],
  },
  {
    slug: 'dunes',
    title: 'From Above',
    place: 'Desert Aerials',
    year: '2023',
    blurb: 'One week photographing dune fields and dry washes from a small plane.',
    photos: [
      { id: 'photo-1603693786247-08edd05f445c', w: 5472, h: 3648, tone: '#c9782f', alt: 'An orange dune ridge curving between bright sand and deep black shadow', caption: 'Single dune ridge, late afternoon', focus: '45% 60%' },
      { id: 'photo-1722614662414-c4551c3d393e', w: 6000, h: 4000, tone: '#d6d5da', alt: 'Fine diagonal ripples across white sand', caption: 'White sand, midday' },
      { id: 'photo-1549911511-2facc3f4593f', w: 3648, h: 5472, tone: '#2e2220', alt: 'Dark eroded ridges and gullies seen from the air', caption: 'Eroded ridges, first light' },
      { id: 'photo-1708457642893-9eafc31ca8a8', w: 9504, h: 5346, tone: '#8d7d7a', alt: 'Branching dry channels spreading across a flat desert floor, from the air', caption: 'Dry wash' },
      { id: 'photo-1704557621848-e7a5451e5a99', w: 4640, h: 6960, tone: '#a8734f', alt: 'A thin dark river winding away across brown desert, from the air', caption: 'River after rain' },
      { id: 'photo-1753037589670-a97834dd0949', w: 6720, h: 3780, tone: '#5d4530', alt: 'Low sun picking out rippled brown dunes', caption: 'Last pass before sunset' },
    ],
  },
];

export const about = {
  photo: { id: 'photo-1499417267106-45cebb7187c9', w: 3509, h: 4867, tone: '#c4c4c4', alt: 'Black-and-white silhouette of a photographer with a backpack leaning over a camera on a tripod', caption: '' } satisfies Photo,
  bio: [
    "I'm a landscape and travel photographer working between Reykjavík and Portland, Oregon. I trained as a cartographer before picking up a camera.",
    'Most of my work is shot on film: a 4x5 field camera when weather slows down, and a Mamiya 7 in cold conditions. Prints are made to order on archival cotton rag.',
  ],
};

export const prints = {
  blurb: 'Open-edition archival prints on cotton rag paper, unframed and shipped flat.',
  // Width and height in inches. The page draws the three to scale.
  options: [
    { size: '8 × 10″', w: 10, h: 8, price: '$45', note: 'Unframed, archival cotton rag.' },
    { size: '16 × 20″', w: 20, h: 16, price: '$120', note: 'Unframed, signed on the back.' },
    { size: '24 × 36″', w: 36, h: 24, price: '$280', note: 'Unframed, signed on the back. Ships flat.' },
  ],
};
