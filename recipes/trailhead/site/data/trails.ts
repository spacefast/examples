export type Difficulty = "Moderate" | "Hard" | "Serious" | "Multi-day";

export type Photo = {
  /**
   * Absolute URLs only. The @spacefast/image loader rewrites these to
   * i0.wp.com transform URLs; a relative /public path would pass through
   * unchanged and ship the original bytes.
   */
  src: string;
  alt: string;
  /** Unsplash doesn't require attribution and we can't verify photographers, so
   *  every photo is credited to the source rather than to a guessed name. */
  credit: string;
};

/** A height along the walk. Named points are published heights; unnamed ones shape the line between them. */
export type ProfilePoint = { km: number; m: number; name?: string };

export type RouteLeg = {
  name: string;
  marker: string;
  /** Where this leg starts and ends along the walk. */
  km: [number, number];
  detail: string;
};

export type Trail = {
  slug: string;
  name: string;
  park: string;
  /** Region line shown under the trail name. */
  country: string;
  /** Used only to count how many countries the guide covers. */
  nation: string;
  tagline: string;
  difficulty: Difficulty;
  shape: string;
  /** Canonical figures. Both unit systems are derived from these — see lib/units.ts. */
  distanceKm: number;
  gainM: number;
  highPointM: number;
  highPointNote?: string;
  time: string;
  season: string;
  trailhead: string;
  profile: ProfilePoint[];
  intro: string[];
  photo: Photo;
  secondaryPhoto: Photo;
  secondaryCaption: string;
  route: RouteLeg[];
  access: string[];
  knowBefore: string[];
};

/** Least climbing first. The index and the previous and next links follow this order. */
export const trails: Trail[] = [
  {
    slug: "tre-cime-di-lavaredo",
    name: "Tre Cime di Lavaredo Loop",
    park: "Parco Naturale Tre Cime",
    country: "Dolomites, Italy",
    nation: "Italy",
    tagline: "A wide high-altitude loop around three iconic Dolomite towers.",
    difficulty: "Moderate",
    shape: "Loop",
    distanceKm: 10,
    gainM: 350,
    highPointM: 2454,
    highPointNote: "Forcella Lavaredo",
    time: "3–4 hours",
    season: "Late May to mid October",
    trailhead: "Rifugio Auronzo, top of the Misurina toll road",
    profile: [
      { km: 0, m: 2320, name: "Rifugio Auronzo" },
      { km: 2, m: 2344, name: "Rifugio Lavaredo" },
      { km: 3, m: 2454, name: "Forcella Lavaredo" },
      { km: 5, m: 2405, name: "Rifugio Locatelli" },
      { km: 6.3, m: 2170 },
      { km: 7.6, m: 2283, name: "Malga Langalm" },
      { km: 8.8, m: 2315 },
      { km: 10, m: 2320, name: "Rifugio Auronzo" },
    ],
    intro: [
      "Cima Grande (2,999 m), Cima Ovest, and Cima Piccola rise straight off an open plateau above Rifugio Auronzo. The Misurina toll road lifts you to 2,320 m at the start, leaving a gently graded 10 km loop around the base of the walls.",
      "Walk counter-clockwise so the sheer north faces appear suddenly as you top Forcella Lavaredo. Between 1915 and 1917 this plateau was the Austro-Hungarian and Italian front line, and wartime trenches and tunnels through Monte Paterno still line the route.",
    ],
    photo: {
      src: "https://images.unsplash.com/photo-1651578852608-0200168d48f6",
      alt: "Three towers of Tre Cime di Lavaredo silhouetted against an orange sunset",
      credit: "Unsplash",
    },
    secondaryPhoto: {
      src: "https://images.unsplash.com/photo-1503751255376-7ab426c8cb60",
      alt: "Pale gravel track curving across an alpine plateau below Dolomite cliffs",
      credit: "Unsplash",
    },
    secondaryCaption:
      "The wide gravel track beneath the south faces. Easy footing, though you feel the 2,320 m elevation.",
    route: [
      {
        name: "Rifugio Auronzo to Rifugio Lavaredo",
        marker: "0–2 km",
        km: [0, 2],
        detail:
          "Near-level gravel track beneath the south walls past the Cappella degli Alpini. Busy and straightforward.",
      },
      {
        name: "Forcella Lavaredo",
        marker: "2–3 km",
        km: [2, 3],
        detail:
          "Short climb to the 2,454 m col, where all three north faces open into view at once.",
      },
      {
        name: "Rifugio Locatelli",
        marker: "3–5 km",
        km: [3, 5],
        detail:
          "Traverse to the Dreizinnenhütte viewpoint, with World War I trenches behind the hut and a tunnelled scramble up Monte Paterno if you carry a helmet and head torch.",
      },
      {
        name: "Malga Langalm and return",
        marker: "5–10 km",
        km: [5, 10],
        detail:
          "Drop north-west into Val Rinbianco, contour past the Langalm dairy hut, and climb steadily back around the west side to Auronzo as the crowds fade.",
      },
    ],
    access: [
      "The Misurina toll road costs about €30 per car and gates off early on August weekends once the upper lot fills.",
      "Summer Bus 444 from Cortina, Dobbiaco, and Misurina skips the parking queue.",
      "No permit is needed for the trail. The road normally opens between late May and mid June and closes with the first heavy snow.",
    ],
    knowBefore: [
      "You start at 2,320 m straight from the car, so pace the first climb.",
      "July and August bring afternoon thunderstorms; aim to clear the col by early afternoon.",
      "The rifugi serve hot meals and most take cards, though carrying cash is sensible. Book beds at Locatelli well ahead for sunrise.",
      "Sunrise and sunset light up the north faces; midday brings flat light and heavy foot traffic.",
    ],
  },
  {
    slug: "angels-landing",
    name: "Angels Landing",
    park: "Zion National Park",
    country: "Utah, USA",
    nation: "United States",
    tagline: "Two miles of switchbacks, then half a mile of chains along a sandstone fin.",
    difficulty: "Serious",
    shape: "Out and back",
    distanceKm: 8.69,
    gainM: 453.6,
    highPointM: 1764.8,
    time: "4–5 hours",
    season: "March to November",
    trailhead: "The Grotto, shuttle stop 6, Zion Canyon Scenic Drive",
    profile: [
      { km: 0, m: 1311, name: "The Grotto" },
      { km: 1.3, m: 1420 },
      { km: 2.09, m: 1500, name: "Refrigerator Canyon" },
      { km: 3.06, m: 1610, name: "Walter's Wiggles" },
      { km: 3.22, m: 1631, name: "Scout Lookout" },
      { km: 4.345, m: 1764.8, name: "Angels Landing" },
      { km: 5.47, m: 1631 },
      { km: 5.63, m: 1610 },
      { km: 6.6, m: 1500 },
      { km: 7.39, m: 1420 },
      { km: 8.69, m: 1311, name: "The Grotto" },
    ],
    intro: [
      "The chained half mile gets the photographs, while the first two miles do the real climbing: a paved riverside approach, a shaded canyon slot, and 21 switchbacks cut into the cliff in 1926 by Zion's first custodian, Walter Ruesch.",
      "Above Scout Lookout the trail narrows to a Navajo sandstone fin with bolted chains and steep drops on both sides. It is not technical climbing, just sustained exposure on rock polished slick by foot traffic, which is why Zion requires a permit past the saddle.",
    ],
    photo: {
      src: "https://images.unsplash.com/photo-1515601915049-08c8836c2204",
      alt: "Zion Canyon at dusk from Angels Landing with the Virgin River below",
      credit: "Unsplash",
    },
    secondaryPhoto: {
      src: "https://images.unsplash.com/photo-1564114615572-2cb0adc5c88a",
      alt: "Sandstone walls of Zion Canyon framing the Virgin River cottonwoods",
      credit: "Unsplash",
    },
    secondaryCaption:
      "Cottonwoods along the Virgin River from the West Rim Trail. The first two miles climb above this stretch.",
    route: [
      {
        name: "The Grotto to Refrigerator Canyon",
        marker: "0.0–1.3 mi",
        km: [0, 2.09],
        detail:
          "Cross the footbridge, turn right, and climb the paved West Rim Trail up the canyon wall into Refrigerator Canyon, a shaded slot that stays about 15°F cooler than the river.",
      },
      {
        name: "Walter's Wiggles",
        marker: "1.3–1.9 mi",
        km: [2.09, 3.06],
        detail:
          "Twenty-one tight paved switchbacks stacked up a cliff gap. Short, steep, and over faster than they look from below.",
      },
      {
        name: "Scout Lookout",
        marker: "2.0 mi",
        km: [3.06, 3.22],
        detail:
          "A wide sandy saddle with a vault toilet and open canyon views. No permit is needed to reach this point, and turning around here is still a full hike.",
      },
      {
        name: "The chains",
        marker: "2.0–2.7 mi",
        km: [3.22, 4.345],
        detail:
          "Half a mile of exposed sandstone fin with bolted chains and worn footholds. Expect 500 feet of climbing, 1,000-foot drops on both sides, and single-file passing.",
      },
    ],
    access: [
      "A permit is required past Scout Lookout. Recreation.gov runs a seasonal lottery and a day-before lottery ($6 to apply, $3 per person if awarded).",
      "Zion Canyon Scenic Drive is closed to private cars most of the year. Park at the visitor center and take the shuttle to stop 6; first buses leave around 6 a.m. in summer and lines build by 8 a.m.",
      "No permit is required to hike the West Rim Trail up to Scout Lookout.",
    ],
    knowBefore: [
      "Skip the chains after rain or whenever ice lingers on the ridge (common from December to February).",
      "People have died falling from this fin. The exposure is real and the sandstone is polished smooth.",
      "There is no water or shade above Refrigerator Canyon. Carry three litres in summer, when Zion routinely tops 100°F.",
      "Start on the first shuttle or in the last two hours of light to avoid queues along the chains.",
    ],
  },
  {
    slug: "plain-of-six-glaciers",
    name: "Plain of Six Glaciers",
    park: "Banff National Park",
    country: "Alberta, Canada",
    nation: "Canada",
    tagline:
      "Walk past the Lake Louise crowds into a narrow glacial valley and a 1927 log teahouse.",
    difficulty: "Moderate",
    shape: "Out and back",
    distanceKm: 13.8,
    gainM: 464,
    highPointM: 2195,
    highPointNote: "the moraine viewpoint",
    time: "4–5 hours",
    season: "Late June to early October",
    trailhead: "Lake Louise lakeshore, in front of the Chateau",
    profile: [
      { km: 0, m: 1731, name: "Lake Louise" },
      { km: 2, m: 1738 },
      { km: 4, m: 1920 },
      { km: 5.3, m: 2100, name: "Teahouse" },
      { km: 6.9, m: 2195, name: "Moraine viewpoint" },
      { km: 8.5, m: 2100 },
      { km: 9.8, m: 1920 },
      { km: 11.8, m: 1738 },
      { km: 13.8, m: 1731, name: "Lake Louise" },
    ],
    intro: [
      "Most visitors walk the first kilometre along Lake Louise for a photo and turn back. Stay on the trail another six kilometres and the crowds thin out fast as the valley narrows between Mount Victoria and Mount Lefroy.",
      "At 5.3 km sits a two-storey log teahouse built by the Canadian Pacific Railway in 1927 for its Swiss guides. No road reaches it: supplies still come up by horse and propane is flown in at the start of summer.",
    ],
    photo: {
      src: "https://images.unsplash.com/photo-1531509519770-55e7459de67c",
      alt: "Turquoise Lake Louise below a steep rock face with snowy peaks behind",
      credit: "Unsplash",
    },
    secondaryPhoto: {
      src: "https://images.unsplash.com/photo-1663401632309-5eeb06854bf9",
      alt: "Morning light on Mount Victoria reflected in still Lake Louise",
      credit: "Unsplash",
    },
    secondaryCaption:
      "Still water at sunrise before the nine o'clock rush. Taking the early shuttle makes the lakeshore stretch quiet.",
    route: [
      {
        name: "The lakeshore",
        marker: "0–2 km",
        km: [0, 2],
        detail:
          "Flat, wide gravel path with the turquoise glacial-silt lake on your left. About 25 minutes of walking leaves most foot traffic behind.",
      },
      {
        name: "Into the valley",
        marker: "2–4 km",
        km: [2, 4],
        detail:
          "Cross the gravel outwash flats and climb switchbacks through old avalanche chutes. Step downhill when horses from the Chateau stables pass on the lower trail.",
      },
      {
        name: "The teahouse",
        marker: "5.3 km",
        km: [4, 5.3],
        detail:
          "Soup, scones, and loose-leaf tea on a wood porch. Cash only, no power line, open roughly June to early October depending on snowpack.",
      },
      {
        name: "The lateral moraine",
        marker: "5.3–6.9 km",
        km: [5.3, 6.9],
        detail:
          "Continue along the moraine crest to the viewpoint below Abbot Pass, where all six glaciers sit in one frame and seracs calve across the valley.",
      },
    ],
    access: [
      "A Parks Canada pass is required anywhere in Banff National Park.",
      "Lake Louise parking fills before dawn in peak season. Book the Parks Canada shuttle from the Lake Louise Ski Resort park-and-ride or ride Roam transit from Banff.",
      "No hiking permit is required. Linking back via Lake Agnes and the Big Beehive adds about 4 km and 200 m of climbing.",
    ],
    knowBefore: [
      "Grizzly country: carry bear spray within reach, make noise in wooded switchbacks, and check Parks Canada for seasonal group-size rules.",
      "Bring cash if you plan to eat or drink at the teahouse.",
      "Cold air pools in the upper valley; temperatures can drop from 25°C at the lake to near freezing with wind at the moraine.",
      "Stay off the glacier and out of the Death Trap below Abbot Pass, an active icefall zone.",
    ],
  },
  {
    slug: "chain-lakes-loop",
    name: "Chain Lakes Loop",
    park: "Mount Baker–Snoqualmie National Forest",
    country: "Washington, USA",
    nation: "United States",
    tagline: "Four alpine lakes, one saddle, and two volcanoes in view all day.",
    difficulty: "Moderate",
    shape: "Loop",
    distanceKm: 10.46,
    gainM: 554.7,
    highPointM: 1645.9,
    highPointNote: "Herman Saddle",
    time: "4–5 hours",
    season: "Late July to early October",
    trailhead: "Artist Point, end of the Mt Baker Highway (SR 542)",
    profile: [
      { km: 0, m: 1554, name: "Artist Point" },
      { km: 1.6, m: 1500 },
      { km: 3.06, m: 1435, name: "Mazama Lake" },
      { km: 4.99, m: 1463, name: "Iceberg Lake" },
      { km: 6.76, m: 1645.9, name: "Herman Saddle" },
      { km: 8.5, m: 1290, name: "Bagley Lakes" },
      { km: 10.46, m: 1554, name: "Artist Point" },
    ],
    intro: [
      "Artist Point sits at 5,100 feet at the end of the Mt Baker Highway, so this loop starts in open alpine heather with Mount Shuksan to the east and Mount Baker to the west.",
      "The trail traverses below Table Mountain, passes four lakes under Mazama Dome, climbs to Herman Saddle, and drops through Bagley Lakes before climbing back to the road. The snow season keeps the window short: the ski area down the road recorded a world-record 1,140 inches in 1998–99, and SR 542 rarely opens to Artist Point before July.",
    ],
    photo: {
      src: "https://images.unsplash.com/photo-1600298881974-6be191ceeda1",
      alt: "Glaciated peak of Mount Shuksan rising above subalpine firs",
      credit: "Unsplash",
    },
    secondaryPhoto: {
      src: "https://images.unsplash.com/photo-1418065460487-3e41a6c84dc5",
      alt: "Low cloud drifting through conifers on a steep mountainside",
      credit: "Unsplash",
    },
    secondaryCaption:
      "Even when Artist Point sits in fog, the basin below Herman Saddle is often clear.",
    route: [
      {
        name: "Artist Point to Mazama Lake",
        marker: "0.0–1.9 mi",
        km: [0, 3.06],
        detail:
          "Head west from the upper lot along the Chain Lakes Trail beneath the andesite cliffs of Table Mountain with Mount Baker straight ahead, dropping slightly into the lakes basin.",
      },
      {
        name: "The four lakes",
        marker: "1.9–3.1 mi",
        km: [3.06, 4.99],
        detail:
          "Mazama, Iceberg, Hayes, and Arbuthnot lakes sit across heather benches and rock slabs. Iceberg is cold snowmelt; overnight camping is restricted to designated sites.",
      },
      {
        name: "Herman Saddle",
        marker: "3.1–4.2 mi",
        km: [4.99, 6.76],
        detail:
          "About 700 feet of switchbacks up to the saddle between Mazama Dome and Table Mountain. Steep snowfields often hold on the north slope into August.",
      },
      {
        name: "Bagley Lakes and return",
        marker: "4.2–6.5 mi",
        km: [6.76, 10.46],
        detail:
          "A steady descent to Bagley Lakes and the stone bridge, followed by a 700-foot climb past Heather Meadows back to the parking lot.",
      },
    ],
    access: [
      "No day-hiking permit is required. Display a Northwest Forest Pass or America the Beautiful pass at Artist Point.",
      "Part of the loop enters the Mt Baker Wilderness: no bikes, no drones, and a 12-person group limit.",
      "Check Forest Service road updates before driving up; SR 542 above Heather Meadows opens anywhere between early July and early August.",
    ],
    knowBefore: [
      "The Artist Point lot fills by 9 a.m. on clear weekends, with overflow parking two miles down the road.",
      "Walk clockwise to finish the main climb early and face Mount Shuksan on the descent.",
      "Black bears feed on blueberries across the basin from late August through September.",
      "Marine fog rolls in fast. Pack a rain shell even on a clear morning forecast.",
    ],
  },
  {
    slug: "tongariro-alpine-crossing",
    name: "Tongariro Alpine Crossing",
    park: "Tongariro National Park",
    country: "Manawatū-Whanganui, New Zealand",
    nation: "New Zealand",
    tagline: "Nineteen kilometres one way across an active volcanic saddle.",
    difficulty: "Hard",
    shape: "Point to point",
    distanceKm: 19.4,
    gainM: 765,
    highPointM: 1886,
    highPointNote: "Red Crater",
    time: "6–8 hours",
    season: "November to April without winter gear",
    trailhead: "Mangatepopo road end, finishing at Ketetahi",
    profile: [
      { km: 0, m: 1120, name: "Mangatepopo" },
      { km: 4.5, m: 1350, name: "Soda Springs" },
      { km: 6.5, m: 1650, name: "South Crater" },
      { km: 7.5, m: 1665 },
      { km: 9, m: 1886, name: "Red Crater" },
      { km: 9.7, m: 1695, name: "Emerald Lakes" },
      { km: 11, m: 1725, name: "Blue Lake" },
      { km: 13.6, m: 1450, name: "Ketetahi shelter" },
      { km: 16.6, m: 1040 },
      { km: 19.4, m: 760, name: "Ketetahi" },
    ],
    intro: [
      "This one-way 19.4 km crossing climbs between two active volcanoes past old lava flows, steaming vents, mineral lakes, and a long tussock descent into podocarp forest. There is no road exit mid-route, no drinking water, and fast-moving alpine weather.",
      "In 1887, Te Heuheu Tūkino IV of Ngāti Tūwharetoa gifted the peaks to protect them, creating the world's fourth national park. The summits are tapu: markers up Ngāuruhoe were removed at the iwi's request, and hikers should stay on the main crossing.",
    ],
    photo: {
      src: "https://images.unsplash.com/photo-1633231610793-a5be285cb418",
      alt: "Line of hikers crossing a snowfield high on Mount Tongariro",
      credit: "Unsplash",
    },
    secondaryPhoto: {
      src: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d",
      alt: "Footbridge with green rails leading into dense forest",
      credit: "Unsplash",
    },
    secondaryCaption:
      "The last hour down to Ketetahi runs through native forest, the only shade on the route.",
    route: [
      {
        name: "Mangatepopo valley",
        marker: "0–4.5 km",
        km: [0, 4.5],
        detail:
          "Gentle boardwalk over old lava flows to the Soda Springs junction. Use this stretch as a warm-up before the climb.",
      },
      {
        name: "The Devil's Staircase",
        marker: "4.5–6.5 km",
        km: [4.5, 6.5],
        detail:
          "Two hundred metres of steep steps onto the South Crater rim. Turn around here if the climb already feels draining, because the exposed ridge comes next.",
      },
      {
        name: "South Crater to Red Crater",
        marker: "6.5–9 km",
        km: [6.5, 9],
        detail:
          "Cross the flat crater floor and climb a narrow ridge to 1,886 m at Red Crater, an active scoria cone venting sulphur above the central plateau.",
      },
      {
        name: "Emerald Lakes and Blue Lake",
        marker: "9–11 km",
        km: [9, 11],
        detail:
          "Steep, loose scree drops past three mineral-tinted lakes toward Blue Lake. Blue Lake is tapu: do not touch or drink the water, and do not eat beside the shore.",
      },
      {
        name: "Ketetahi descent",
        marker: "11–19.4 km",
        km: [11, 19.4],
        detail:
          "Eight kilometres and 1,100 metres downhill across tussock switchbacks, past Ketetahi shelter, and through native forest to the car park.",
      },
    ],
    access: [
      "A four-hour parking limit at Mangatepopo makes a shuttle effectively mandatory. Operators in Whakapapa, National Park, and Tūrangi run morning drop-offs and afternoon pick-ups.",
      "Check the Department of Conservation (DOC) page before travelling for current summer booking rules.",
      "From May to October this is a winter mountaineering route requiring ice axe, crampons, and alpine training or a guide.",
    ],
    knowBefore: [
      "Carry at least two litres of water and full windproof rain gear; there is no drinking water or reliable shelter on the crossing.",
      "Te Māri erupted in 2012. Follow all GeoNet and DOC volcanic hazard closures.",
      "Catch the early shuttle so you do not rush the long descent before the final pick-up.",
      "Take short, heel-first steps on the loose scree below Red Crater and stay clear of hikers above you.",
    ],
  },
  {
    slug: "laugavegur",
    name: "Laugavegur",
    park: "Fjallabak Nature Reserve",
    country: "Southern Highlands, Iceland",
    nation: "Iceland",
    tagline:
      "Fifty-five kilometres from geothermal springs through lava desert to birch forest.",
    difficulty: "Multi-day",
    shape: "Point to point, 4 days",
    distanceKm: 55,
    gainM: 1100,
    highPointM: 1027,
    highPointNote: "Hrafntinnusker",
    time: "4 days, 3 nights",
    season: "Late June to early September",
    trailhead: "Landmannalaugar, finishing at Þórsmörk",
    profile: [
      { km: 0, m: 590, name: "Landmannalaugar" },
      { km: 12, m: 1027, name: "Hrafntinnusker" },
      { km: 17, m: 960 },
      { km: 24, m: 540, name: "Álftavatn" },
      { km: 39.5, m: 500, name: "Emstrur" },
      { km: 50, m: 250 },
      { km: 55, m: 200, name: "Þórsmörk" },
    ],
    intro: [
      "Iceland's best-known multi-day trek shifts terrain every few hours: coloured rhyolite hills, an obsidian snow plateau, a green lake basin, black sand plains, a glacial canyon, and birch woods beneath three ice caps.",
      "Daily stages are 12 to 15 km between staffed huts, usually walked south from Landmannalaugar to Þórsmörk to put the main climb on day one. What makes the route demanding is exposure, unbridged glacial rivers, and July sleet at 1,000 m. Adding Fimmvörðuháls to Skógar turns it into a six-day crossing.",
    ],
    photo: {
      src: "https://images.unsplash.com/photo-1726533870778-8be51bf99bb1",
      alt: "Aerial view of banded rhyolite ridges and a switchback footpath at Landmannalaugar",
      credit: "Unsplash",
    },
    secondaryPhoto: {
      src: "https://images.unsplash.com/photo-1695456166343-918eba48421d",
      alt: "Green crater lake with a small island, surrounded by brown volcanic hills in the Icelandic highlands",
      credit: "Unsplash",
    },
    secondaryCaption:
      "A crater lake in the highlands. Check whether water is glacial or geothermal before filling bottles.",
    route: [
      {
        name: "Landmannalaugar to Hrafntinnusker",
        marker: "Day 1: 12 km, +470 m",
        km: [0, 12],
        detail:
          "Climb through the Laugahraun lava field into yellow and rust rhyolite hills with steam vents beside snowbanks. At 1,027 m, Hrafntinnusker is the coldest overnight stop.",
      },
      {
        name: "Hrafntinnusker to Álftavatn",
        marker: "Day 2: 12 km, −490 m",
        km: [12, 24],
        detail:
          "Cross the obsidian snow plateau, drop down the loose Jökultungur slope into green valley floor, and ford two small streams to the lake hut below Stórasúla.",
      },
      {
        name: "Álftavatn to Emstrur (Botnar)",
        marker: "Day 3: 15 km, −40 m",
        km: [24, 39.5],
        detail:
          "Cross the Bláfjallakvísl and Innri-Emstruá rivers, then walk across windswept black sand plains below Mýrdalsjökull.",
      },
      {
        name: "Emstrur to Þórsmörk",
        marker: "Day 4: 15 km, −300 m",
        km: [39.5, 55],
        detail:
          "Pass the rim of the Markarfljót canyon, descend through Almenningar, wade the deep Þröngá river, and enter the birch woods of Þórsmörk.",
      },
    ],
    access: [
      "Huts are run by Ferðafélag Íslands and sell out months ahead, often in January. Tent camping is restricted to paid hut grounds.",
      "Highland buses run daily in season between Reykjavík, Landmannalaugar, and Þórsmörk, taking roughly four hours each way on F-roads.",
      "No permit is needed, though huts and buses only run from roughly 25 June to early September.",
    ],
    knowBefore: [
      "Unbridged glacial rivers run knee to thigh deep. Pack river-crossing shoes, unclip your hip belt, face upstream, and cross before afternoon snowmelt rises.",
      "Expect near-freezing wind and horizontal rain even in July; a memorial near Hrafntinnusker marks a June hypothermia fatality.",
      "There is no food resupply along the trail; carry all four days of rations.",
      "Book huts before booking flights, as space sells out in both directions.",
    ],
  },
];
