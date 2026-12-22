// All listing content lives here. Swap these values to use the site for another home.

export const property = {
  address: "1428 Vista Del Mar",
  cityState: "La Jolla, CA 92037",
  price: 4295000,
  status: "For sale",
  beds: 5,
  baths: 4.5,
  sqft: 4820,
  lotSqft: 11200,
  yearBuilt: 2019,
  pricePerSqft: 891,
  mlsId: "LJ-2406-1428",
  propertyType: "Single Family Residence",
  tagline:
    "Coastal contemporary rebuilt in 2019 above La Jolla Cove, with pocketing glass walls, an infinity pool, and ocean views across three levels.",
};

// Each photo belongs to one room on the plan.
// `w` and `h` keep the photo's own shape, so nothing is cropped.
export const photos = {
  pool: {
    id: "photo-1613490493576-7fde63acd811", w: 3, h: 2,
    alt: "White two-storey house with timber ceilings and glass balconies behind a long dark-tiled pool",
    caption: "Infinity pool and terrace",
  },
  great: {
    id: "photo-1600566753086-00f18fb6b3ea", w: 3, h: 2,
    alt: "Living room with blue-grey sofas, a wall of glass, an open oak staircase and a golden retriever on the rug",
    caption: "Great room",
  },
  dining: {
    id: "photo-1779903726785-7cf25bed78f7", w: 3, h: 2,
    alt: "Oval dining table with tan leather chairs beside corner windows looking over the beach and ocean",
    caption: "Dining room and the view",
  },
  kitchen: {
    id: "photo-1682888813789-c39fe30921e2", w: 3, h: 2,
    alt: "White kitchen with a veined marble waterfall island, pendant lights and pale oak floors",
    caption: "Kitchen with waterfall island",
  },
  office: {
    id: "photo-1764743111075-fb988af9ed75", w: 1, h: 1,
    alt: "Home office with a built-in desk, wood panelling, open shelves and tall cabinets",
    caption: "Office with built-in desk",
  },
  primary: {
    id: "photo-1796152479329-a67bfb9752af", w: 3, h: 2,
    alt: "Bedroom at dusk with the bed facing floor-to-ceiling glass, a balcony and the ocean",
    caption: "Ocean-view primary suite",
  },
  bath: {
    id: "photo-1671497601148-bc2375e45a74", w: 16, h: 9,
    alt: "Dark stone bathroom with a freestanding tub beside a full-height window over dune grass and surf",
    caption: "Primary bath",
  },
  bed2: {
    id: "photo-1766431066492-9bec8410a57b", w: 3, h: 2,
    alt: "Bed with white linen and patterned pillows beside a wooden nightstand stacked with books",
    caption: "Bedroom 2",
  },
  guest: {
    id: "photo-1759264244726-adde4e4318fc", w: 3, h: 2,
    alt: "Bed with an upholstered headboard and white linen under a woven wall hanging",
    caption: "Guest suite",
  },
  wine: {
    id: "photo-1778731660309-ea75319fa74c", w: 2, h: 3,
    alt: "Three lit wall niches holding rows of wine bottles above pale cabinets",
    caption: "Wine room",
  },
  gym: {
    id: "photo-1761971975858-c487bc10daab", w: 3, h: 4,
    alt: "Exercise room with yoga mats and blocks on a dark floor beside an oak wall",
    caption: "Gym",
  },
  media: {
    id: "photo-1793613345163-f77dcb7f9ba2", w: 2, h: 3,
    alt: "Lounge with a cream sofa, a curved wooden coffee table and a wall-mounted screen",
    caption: "Media lounge",
  },
};

export const photoUrl = (photo, width) =>
  `https://images.unsplash.com/${photo.id}?auto=format&fit=max&w=${width}&q=78`;

// The plan. Units are the SVG's own, 400 wide. Rooms are [left, top, right, bottom].
// A room without its own photo names the nearest one in `near`.
// `doors` are gaps in the walls and `glass` is glazing, both as [x1, y1, x2, y2].
export const levels = [
  {
    id: "main",
    label: "Main level",
    rooms: [
      { name: "Office", box: [10, 10, 112, 104], photo: "office" },
      { name: "Foyer", box: [112, 10, 204, 104], near: "great" },
      { name: "Powder", box: [204, 10, 278, 104], near: "great" },
      { name: "Pantry", box: [278, 10, 390, 104], near: "kitchen" },
      { name: "Great room", box: [10, 104, 178, 208], photo: "great" },
      { name: "Dining", box: [178, 104, 278, 208], photo: "dining" },
      { name: "Kitchen", box: [278, 104, 390, 208], photo: "kitchen" },
      { name: "Ocean terrace", box: [10, 208, 390, 300], photo: "pool", outside: true },
    ],
    doors: [[140, 10, 176, 10], [112, 60, 112, 84], [130, 104, 186, 104], [178, 122, 178, 208], [278, 122, 278, 208], [300, 104, 326, 104], [214, 104, 236, 104]],
    glass: [[22, 208, 166, 208], [190, 208, 266, 208], [290, 208, 378, 208], [28, 10, 94, 10]],
  },
  {
    id: "upper",
    label: "Upper level",
    rooms: [
      { name: "Bedroom 2", box: [10, 10, 136, 104], photo: "bed2" },
      { name: "Bedroom 3", box: [136, 10, 264, 104], near: "bed2" },
      { name: "Bedroom 4", box: [264, 10, 390, 104], near: "bed2" },
      { name: "Primary suite", box: [10, 140, 188, 300], photo: "primary" },
      { name: "Closets", box: [188, 140, 390, 206], near: "primary" },
      { name: "Sitting", box: [188, 206, 262, 300], near: "primary" },
      { name: "Primary bath", box: [262, 206, 390, 300], photo: "bath" },
    ],
    doors: [[98, 104, 122, 104], [224, 104, 248, 104], [278, 104, 302, 104], [150, 140, 176, 140], [188, 226, 188, 282], [204, 206, 226, 206], [300, 206, 324, 206]],
    glass: [[24, 300, 174, 300], [198, 300, 252, 300], [276, 300, 376, 300], [34, 10, 112, 10], [160, 10, 240, 10], [288, 10, 366, 10]],
  },
  {
    id: "lower",
    label: "Lower level",
    rooms: [
      { name: "Wine room", box: [10, 10, 122, 140], photo: "wine" },
      { name: "Media lounge", box: [122, 10, 390, 140], photo: "media" },
      { name: "Gym and sauna", box: [10, 140, 200, 300], photo: "gym" },
      { name: "Guest suite", box: [200, 140, 390, 300], photo: "guest" },
    ],
    doors: [[122, 84, 122, 112], [146, 140, 176, 140], [330, 140, 356, 140]],
    glass: [[24, 300, 186, 300], [214, 300, 376, 300]],
  },
];

export const highlights = [
  {
    title: "Chef's kitchen",
    body: "Calacatta marble waterfall island, dual Sub-Zero refrigerators, a 48\" Wolf range, and a walk-in butler's pantry.",
  },
  {
    title: "Ocean-view primary suite",
    body: "Upper-level primary suite with a sitting room, dual walk-in closets, and a wrap terrace facing the Pacific.",
  },
  {
    title: "Infinity pool and spa",
    body: "Negative-edge pool and raised spa overlooking the water, beside an outdoor kitchen and sunken fire lounge.",
  },
  {
    title: "Walls of glass",
    body: "Fleetwood pocketing sliders open the main-level living and dining area directly onto the ocean terrace.",
  },
  {
    title: "Solar and home systems",
    body: "Owned 14.2 kW solar array, Tesla Powerwall battery, Lutron lighting, and Control4 automation.",
  },
  {
    title: "Lower-level wellness wing",
    body: "Glass-fronted gym, infrared sauna, media lounge, and a temperature-controlled 600-bottle wine room.",
  },
];

export const features = [
  ["Bedrooms", "5"],
  ["Bathrooms", "4 full, 1 half"],
  ["Interior", "4,820 sq ft"],
  ["Price per sq ft", "$891"],
  ["Lot size", "0.26 acre (11,200 sq ft)"],
  ["Year built", "2019"],
  ["Garage", "3-car, EV-ready"],
  ["Parking", "Gated motor court, 6 total"],
  ["Heating and cooling", "Zoned forced air and A/C"],
  ["Flooring", "Wide-plank white oak"],
  ["Roof", "Standing-seam metal"],
  ["HOA", "None"],
];

export const neighborhood = {
  name: "Lower Hermosa, La Jolla",
  blurb:
    "Between La Jolla Village and the shoreline. La Jolla Cove and the tide pools are a five-minute walk; Girard Avenue cafés, galleries, and the farmers market are under a mile away.",
  walkScore: 84,
  points: [
    ["La Jolla Cove", "0.4 mi"],
    ["Bird Rock Coffee Roasters", "0.5 mi"],
    ["La Jolla Elementary", "0.6 mi"],
    ["The Village (Girard Ave)", "0.7 mi"],
    ["Torrey Pines State Reserve", "3.2 mi"],
    ["San Diego Intl (SAN)", "12 mi"],
  ],
};

export const agent = {
  name: "Marisol Vega",
  title: "Founding Partner",
  brokerage: "Coastline & Co. Realty",
  phone: "(858) 555-0142",
  phoneHref: "tel:+18585550142",
  email: "marisol@example.com",
  blurb:
    "Marisol has represented coastal properties in La Jolla for sixteen years and lives three blocks from this house.",
};

export const fmtUSD = (n) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
