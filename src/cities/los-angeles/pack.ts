import type { CityPack, Fact, Question, Reading } from "../types";

const latJungles = "https://www.latimes.com/archives/la-xpm-1988-06-11-me-4105-story.html";
const latJungles2 = "https://www.latimes.com/archives/la-xpm-1988-06-18-me-4593-story.html";
const wikiBaldwin = "https://en.wikipedia.org/wiki/Baldwin_Village,_Los_Angeles";
const griffith = "https://griffithobservatory.lacity.gov/about/observatory-history/historical-timeline/";
const signTrust = "https://www.hollywoodsign.org/history-mission";
const watts = "https://www.wattstowers.org/about-us";
const wattsContact = "https://www.wattstowers.org/contact-us";
const bradbury = "https://www.laconservancy.org/learn/historic-places/bradbury-building/";
const unionConservancy = "https://www.laconservancy.org/learn/historic-places/los-angeles-union-station/";
const unionMetro = "https://thesourcearchives.metro.net/2019/04/24/union-station-is-turning-80-celebrate-with-us-on-may-3-and-4/";
const olvera = "https://elpueblo.lacity.gov/articles/olvera-street";
const olveraHistory = "https://elpueblo.lacity.gov/history-el-pueblo";
const cityHistory = "https://lacity.gov/government/history-los-angeles";
const pier = "https://www.smgov.net/Departments/pcd/content.aspx?id=30821";
const pacificPark = "https://pacpark.com/the-santa-monica-pier/";
const canals = "https://venicecanals.org/canals/";
const lotusPark = "https://www.historicechopark.org/blog-1-2/echo-park-lake-lotus-bed";
const lotusTimes = "https://www.latimes.com/local/la-me-lotus-echo-park-20130606-dto-htmlstory.html";
const capitol = "https://www.laconservancy.org/learn/historic-places/capitol-records-tower/";
const river = "https://www.latimes.com/opinion/op-ed/la-oe-macadams-los-angeles-river-20131027-story.html";
const jacaranda = "https://www.latimes.com/lifestyle/story/2024-06-14/where-to-see-jacarandas-in-los-angeles-orange-county-maps";
const ciclavia = "https://ciclavia.org/about/";
const ciclaviaWhat = "https://ciclavia.org/ciclavia_faq/what-is-ciclavia/";

function read(title: string, url: string, note: string, kind: Reading["kind"]): Reading {
  return { title, url, note, kind };
}

const junglesRename: Fact = {
  topic: "place",
  sourceUrl: latJungles,
  text: "On June 11, 1988, the Los Angeles Times reported that the City Council had redesignated a Crenshaw-district neighborhood nicknamed The Jungle, a name the paper tied to tropical vegetation, as Baldwin Village. The article bounded it by La Brea Avenue, Marlton Avenue, Rodeo Road, Martin Luther King Jr. Boulevard, and Santo Tomas Road.",
};

const junglesFoliage: Fact = {
  topic: "botany",
  sourceUrl: latJungles2,
  text: "On June 18, 1988, the Los Angeles Times wrote that the neighborhood had been nicknamed The Jungle more than 30 years earlier because of lush, tropical foliage surrounding the apartment buildings.",
};

const griffithOpen: Fact = {
  topic: "history",
  sourceUrl: griffith,
  text: "Griffith Observatory was formally dedicated on May 14, 1935, and opened to the public on May 15, 1935.",
};

const griffithPark: Fact = {
  topic: "place",
  sourceUrl: griffith,
  text: "On December 16, 1896, the Los Angeles City Council accepted Griffith J. Griffith's donation of 3,015 acres for Griffith Park.",
};

const sign1923: Fact = {
  topic: "history",
  sourceUrl: signTrust,
  text: "The Hollywood Sign Trust says the sign was erected in 1923 by the Hollywoodland Real Estate Group and was meant to last only a year and a half.",
};

const sign1978: Fact = {
  topic: "history",
  sourceUrl: signTrust,
  text: "The Hollywood Sign Trust says it was established in 1978 and unveiled a rebuilt Hollywood Sign that same year.",
};

const wattsName: Fact = {
  topic: "history",
  sourceUrl: watts,
  text: "The Watts Towers Arts Center says Sabato Rodia, known as Simon or Sam, came to Watts in 1921 and spent 33 years building the towers he called Nuestro Pueblo, or Our Town.",
};

const wattsBuild: Fact = {
  topic: "history",
  sourceUrl: watts,
  text: "The Watts Towers Arts Center says the site has seventeen major sculptures of steel covered with mortar and finished with mosaic tile, glass, clay, shells, and rock, and that Rodia did not use a welded inner armature.",
};

const bradburyYear: Fact = {
  topic: "history",
  sourceUrl: bradbury,
  text: "The Los Angeles Conservancy says the Bradbury Building opened in 1893 and is the oldest commercial building remaining in the central city.",
};

const bradburyArchitect: Fact = {
  topic: "history",
  sourceUrl: bradbury,
  text: "The Los Angeles Conservancy says the Bradbury Building's final architect is debated: Lewis Bradbury commissioned Sumner Hunt, George H. Wyman supervised construction, and there is no evidence Wyman changed Hunt's design.",
};

const unionDate: Fact = {
  topic: "history",
  sourceUrl: unionMetro,
  text: "Metro's Source says Los Angeles Union Station opened as the Los Angeles Union Passenger Terminal on May 3, 1939, and was the largest passenger terminal in the Western United States.",
};

const unionDesign: Fact = {
  topic: "place",
  sourceUrl: unionConservancy,
  text: "The Los Angeles Conservancy says Union Station, at 800 N. Alameda St., was completed in 1939 as the last grand railroad station built in America, by John and Donald Parkinson, mixing Spanish Colonial Revival and Art Deco.",
};

const unionBeer: Fact = {
  topic: "event",
  sourceUrl: unionMetro,
  text: "Metro's Source says the Fred Harvey restaurant space at Union Station, staffed in 1939 by Harvey Girls, is now home to the Imperial Western Beer Company.",
};

const pierOpen: Fact = {
  topic: "history",
  sourceUrl: pier,
  text: "The City of Santa Monica says the Municipal Pier opened to the public on September 9, 1909, after sixteen months of construction, and that it was originally built for the city's sanitation needs.",
};

const pierLooff: Fact = {
  topic: "history",
  sourceUrl: pier,
  text: "The City of Santa Monica says Charles I.D. Looff arrived in February 1916 and developed the amusement pier just south of the Municipal Pier. The Hippodrome carousel, built in 1922, has 44 hand-carved horses.",
};

const veniceOpen: Fact = {
  topic: "history",
  sourceUrl: canals,
  text: "The Venice Canals Association says Abbott Kinney opened Venice in America on July 4, 1905, to a crowd it counts at 40,000.",
};

const veniceSix: Fact = {
  topic: "place",
  sourceUrl: canals,
  text: "The Venice Canals Association says six canals remain, about a mile and a half long, fifty feet wide, and five feet deep at the center, and that the City of Los Angeles rebuilt them between 1991 and 1993. The district is National Register site 82002193.",
};

const lotusSpecies: Fact = {
  topic: "botany",
  sourceUrl: lotusPark,
  text: "Historic Echo Park quotes arborist Michael O'Brien: the lake's lotus is Nelumbo nucifera, native from South Asia to Australia, and it is not the Egyptian lotus.",
};

const lotusRestore: Fact = {
  topic: "history",
  sourceUrl: lotusTimes,
  text: "The Los Angeles Times reported that Randy McDonald sold the city 376 lotus plants grown from a cutting he took at Echo Park Lake in 2005, and that those plants went back into the restored lake.",
};

const capitolYear: Fact = {
  topic: "history",
  sourceUrl: capitol,
  text: "The Los Angeles Conservancy says Welton Becket and Associates designed the Capitol Records Tower as the world's first circular office tower. It was completed in 1956 at 1750 North Vine Street.",
};

const capitolMorse: Fact = {
  topic: "history",
  sourceUrl: capitol,
  text: "The Los Angeles Conservancy says the Capitol Records Tower has a spire whose beacon blinks H-O-L-L-Y-W-O-O-D in Morse code, and that the round plan was not designed to look like a stack of records.",
};

const riverConcrete: Fact = {
  topic: "history",
  sourceUrl: river,
  text: "Writing in the Los Angeles Times in 2013, Lewis MacAdams said the U.S. Army Corps of Engineers was called in during the late 1930s and that all but 11 of the Los Angeles River's 52 miles ended up encased in concrete.",
};

const riverFish: Fact = {
  topic: "history",
  sourceUrl: river,
  text: "Lewis MacAdams wrote in the Los Angeles Times that the last steelhead on the Los Angeles River was caught off a bridge in Glendale in 1940, two years after that stretch was paved.",
};

const jacarandaNative: Fact = {
  topic: "botany",
  sourceUrl: jacaranda,
  text: "In June 2024 the Los Angeles Times described Los Angeles jacarandas as Jacaranda mimosifolia, native to Brazil, Argentina, and Bolivia, and quoted Theodore Payne Foundation director Evan Meyer saying the trees are not beneficial to local wildlife.",
};

const jacarandaWest: Fact = {
  topic: "place",
  sourceUrl: jacaranda,
  text: "The Los Angeles Times in June 2024 listed West Los Angeles, at 639 jacaranda trees per square mile, among the densest jacaranda areas, with West Hollywood and Beverly Grove.",
};

const ciclaviaFirst: Fact = {
  topic: "event",
  sourceUrl: ciclavia,
  text: "CicLAvia says the event was inspired by Bogota's weekly Ciclovia and that the first CicLAvia was held on October 10, 2010.",
};

const ciclaviaSunday: Fact = {
  topic: "event",
  sourceUrl: ciclaviaWhat,
  text: "CicLAvia says its Sunday events are free and turn streets into a one-day park for biking, skating, running, watching, and playing.",
};

const olveraOpen: Fact = {
  topic: "history",
  sourceUrl: olvera,
  text: "El Pueblo de Los Angeles says the lane was renamed Olvera Street in 1877 for Agustin Olvera, the county's first judge, and that it opened as a Mexican marketplace on Easter Sunday 1930.",
};

const pueblo1781: Fact = {
  topic: "history",
  sourceUrl: cityHistory,
  text: "The City of Los Angeles says that on September 4, 1781, 44 settlers of Native American, African, and European heritage founded the farming community that became the city, remembered today at El Pueblo de Los Angeles Historical Monument.",
};

function ask(
  id: string,
  landmarkId: string,
  fact: Fact,
  prompt: string,
  choices: [string, string, string, string],
  correct: 0 | 1 | 2 | 3,
  readings: Reading[],
): Question {
  return {
    id,
    landmarkId,
    topic: fact.topic,
    prompt,
    choices,
    correct,
    fact: fact.text,
    sourceUrl: fact.sourceUrl,
    readings,
  };
}

export const losAngeles: CityPack = {
  id: "los-angeles",
  name: "How well do you know your city?",
  script: "Los Angeles",
  bounds: { north: 34.34, south: 33.7, east: -118.15, west: -118.67 },
  center: { lat: 34.05, lng: -118.35 },
  neighborhoods: [
    { id: "hollywood", name: "Hollywood" },
    { id: "downtown", name: "Downtown" },
    { id: "eastside", name: "Eastside" },
    { id: "westside", name: "Westside" },
    { id: "south-la", name: "South LA" },
    { id: "harbor", name: "Harbor" },
    { id: "valley", name: "Valley" },
    { id: "santa-monica-bay", name: "Santa Monica Bay" },
  ],
  layers: [
    { id: "title", z: 1.4, parallax: 0.52 },
    { id: "near", z: 0.4, parallax: 0.36 },
    { id: "mid", z: -0.8, parallax: 0.2 },
    { id: "far", z: -2.2, parallax: 0.08 },
    { id: "sky", z: -4, parallax: 0.03 },
  ],
  titleFrames: [
    "/cities/los-angeles/title/menu1.PNG",
    "/cities/los-angeles/title/menu2.PNG",
    "/cities/los-angeles/title/menu3.PNG",
    "/cities/los-angeles/title/menu4.PNG",
  ],
  landmarks: [
    {
      id: "baldwin-village",
      name: "Baldwin Village",
      neighborhoodId: "south-la",
      lat: 34.015,
      lng: -118.3478,
      pinNote: "Pin from the Baldwin Village Wikipedia coordinates. The hills and the flats are not the same blocks.",
      facts: [junglesRename, junglesFoliage],
      readings: [
        read("The Jungle is renamed", latJungles, "1988 Times brief on the City Council vote and the street bounds.", "article"),
        read("A new name, same blocks", latJungles2, "Residents talk about the foliage nickname and what a new name does not fix.", "article"),
        read("Baldwin Village", wikiBaldwin, "Neighborhood overview and the map pin used here.", "place"),
      ],
    },
    {
      id: "griffith-observatory",
      name: "Griffith Observatory",
      neighborhoodId: "hollywood",
      lat: 34.1182187,
      lng: -118.3002933,
      pinNote: "OpenStreetMap pin for 2800 East Observatory Road, the public address.",
      facts: [griffithOpen, griffithPark],
      readings: [
        read("Observatory timeline", griffith, "The city's own year-by-year account, from the land gift to opening day.", "place"),
      ],
    },
    {
      id: "hollywood-sign",
      name: "Hollywood Sign",
      neighborhoodId: "hollywood",
      lat: 34.1340991,
      lng: -118.321652,
      pinNote: "OpenStreetMap pin for the Hollywood Sign.",
      facts: [sign1923, sign1978],
      readings: [
        read("Hollywood Sign Trust", signTrust, "The trust's history of the 1923 real-estate sign and the 1978 rebuild.", "place"),
      ],
    },
    {
      id: "watts-towers",
      name: "Watts Towers",
      neighborhoodId: "south-la",
      lat: 33.9387202,
      lng: -118.2421529,
      pinNote: "OpenStreetMap pin for the Watts Towers Arts Center campus at 1727 E. 107th Street.",
      facts: [wattsName, wattsBuild],
      readings: [
        read("Watts Towers of Simon Rodia", watts, "How Rodia built Nuestro Pueblo, and what the campus teaches now.", "place"),
        read("Campus address", wattsContact, "1727 East 107th Street. Gallery hours and the parking lot are on this page.", "business"),
      ],
    },
    {
      id: "bradbury",
      name: "Bradbury Building",
      neighborhoodId: "downtown",
      lat: 34.0505462,
      lng: -118.2478629,
      pinNote: "OpenStreetMap pin for the Bradbury Building, 304 South Broadway.",
      facts: [bradburyYear, bradburyArchitect],
      readings: [
        read("Bradbury Building", bradbury, "Conservancy notes on 1893, the court, and the Hunt and Wyman dispute.", "place"),
      ],
    },
    {
      id: "union-station",
      name: "Union Station",
      neighborhoodId: "downtown",
      lat: 34.0558624,
      lng: -118.2342859,
      pinNote: "OpenStreetMap pin for Los Angeles Union Station, 800 N. Alameda Street.",
      facts: [unionDate, unionDesign, unionBeer],
      readings: [
        read("Union Station at 80", unionMetro, "Opening day, May 3, 1939, and the note that the Harvey House space is now Imperial Western Beer Company.", "business"),
        read("L.A. Union Station", unionConservancy, "Parkinson design, Alameda address, and why it is called the last grand station.", "place"),
      ],
    },
    {
      id: "olvera",
      name: "Olvera Street",
      neighborhoodId: "downtown",
      lat: 34.0574634,
      lng: -118.2379182,
      pinNote: "OpenStreetMap pin for Olvera Street.",
      facts: [olveraOpen, pueblo1781],
      readings: [
        read("Olvera Street", olvera, "El Pueblo on the 1877 rename, the 1930 marketplace, and the family-owned puestos.", "business"),
        read("History of El Pueblo", olveraHistory, "Christine Sterling, the Avila Adobe, and the marketplace she opened in 1930.", "article"),
        read("History of Los Angeles", cityHistory, "The city's account of September 4, 1781, and the monument that marks it.", "place"),
      ],
    },
    {
      id: "santa-monica-pier",
      name: "Santa Monica Pier",
      neighborhoodId: "santa-monica-bay",
      lat: 34.0088961,
      lng: -118.4974017,
      pinNote: "OpenStreetMap pin for the Santa Monica Pier.",
      facts: [pierOpen, pierLooff],
      readings: [
        read("Municipal Pier history", pier, "City page on the 1909 concrete pier, the sewer outfall, and Looff's carousel.", "place"),
        read("Pacific Park", pacificPark, "The amusement business on the pier. It dates its own opening to 1996 and runs the solar-powered wheel.", "business"),
      ],
    },
    {
      id: "venice-canals",
      name: "Venice Canals",
      neighborhoodId: "santa-monica-bay",
      lat: 33.9841779,
      lng: -118.466189,
      pinNote: "OpenStreetMap pin for the Venice Canal Historic District. The walkways are a neighborhood, not a shop street.",
      facts: [veniceOpen, veniceSix],
      readings: [
        read("About the canals", canals, "The residents' association on 1905, the six surviving canals, and the 1990s rebuild.", "place"),
      ],
    },
    {
      id: "echo-park-lake",
      name: "Echo Park Lake",
      neighborhoodId: "eastside",
      lat: 34.0747343,
      lng: -118.2592315,
      pinNote: "OpenStreetMap pin for the Life at Echo Park Lake board, on the lake.",
      facts: [lotusSpecies, lotusRestore],
      readings: [
        read("Echo Park Lake lotus bed", lotusPark, "Which plant this is, and which older stories are unproven.", "article"),
        read("The cutting that came back", lotusTimes, "How 376 plants from a 2005 cutting returned to the lake.", "article"),
      ],
    },
    {
      id: "capitol-records",
      name: "Capitol Records Tower",
      neighborhoodId: "hollywood",
      lat: 34.1031111,
      lng: -118.3263493,
      pinNote: "OpenStreetMap pin for 1750 Vine Street.",
      facts: [capitolYear, capitolMorse],
      readings: [
        read("Capitol Records Tower", capitol, "Conservancy on the 1956 round tower, the Morse beacon, and the stack-of-records myth.", "place"),
      ],
    },
    {
      id: "la-river",
      name: "Los Angeles River",
      neighborhoodId: "eastside",
      lat: 34.1065814,
      lng: -118.2449773,
      pinNote: "OpenStreetMap pin on the river bike path in Elysian Valley. The concrete channel runs far past this point.",
      facts: [riverConcrete, riverFish],
      readings: [
        read("A river, again", river, "Lewis MacAdams on the Army Corps channel, the miles of concrete, and the 1940 steelhead.", "article"),
      ],
    },
    {
      id: "jacaranda",
      name: "Jacaranda streets",
      neighborhoodId: "westside",
      lat: 34.0468546,
      lng: -118.430254,
      pinNote: "OpenStreetMap pin for the West Los Angeles neighborhood, one of the dense jacaranda areas in the Times count. It is not one tree.",
      facts: [jacarandaNative, jacarandaWest],
      readings: [
        read("Where to see jacarandas", jacaranda, "Species, origin, the wildlife argument, and the streets with the most trees.", "article"),
      ],
    },
    {
      id: "ciclavia",
      name: "CicLAvia",
      neighborhoodId: "downtown",
      lat: 34.0536961,
      lng: -118.2429212,
      pinNote: "CicLAvia has no permanent corner. This pin is Los Angeles City Hall, a downtown anchor. Routes change every event.",
      facts: [ciclaviaFirst, ciclaviaSunday],
      readings: [
        read("About CicLAvia", ciclavia, "The nonprofit's own history: Bogota's Ciclovia, and October 10, 2010.", "place"),
        read("What is CicLAvia?", ciclaviaWhat, "Free Sunday open streets for bikes, skates, running, and play.", "business"),
      ],
    },
  ],
  questions: [
    ask("jungles-where", "baldwin-village", junglesRename, 'Where is someone when they say they are in "the Jungles"?', ["Leimert Park", "Baldwin Village (Baldwin Hills)", "Long Beach", "Cypress Park"], 1, [
      read("The Jungle is renamed", latJungles, "The 1988 council action and the streets that bound the nickname.", "article"),
      read("Baldwin Village", wikiBaldwin, "How the flats south of Baldwin Hills got a name residents fought over.", "place"),
    ]),
    ask("jungles-plants", "baldwin-village", junglesFoliage, 'The Times said the nickname "The Jungle" first came from what?', ["A film set", "Lush foliage around the apartments", "An amusement park", "A river channel"], 1, [
      read("Residents on the name", latJungles2, "The foliage story, and why a rename did not feel like enough.", "article"),
      read("The Jungle is renamed", latJungles, "Same neighborhood, the council vote a week earlier.", "article"),
    ]),
    ask("griffith-open", "griffith-observatory", griffithOpen, "When did Griffith Observatory open to the public?", ["July 4, 1905", "May 15, 1935", "May 3, 1939", "September 9, 1909"], 1, [
      read("Observatory timeline", griffith, "Dedication May 14, doors open May 15.", "place"),
      read("Park gift, 1896", griffith, "The same timeline starts with Griffith's 3,015 acres.", "article"),
    ]),
    ask("griffith-park", "griffith-observatory", griffithPark, "The observatory stands on land given to the city as which park?", ["Elysian Park", "Griffith Park", "Echo Park", "Barnsdall Art Park"], 1, [
      read("Observatory timeline", griffith, "December 16, 1896: 3,015 acres for Griffith Park.", "place"),
      read("Opening day", griffith, "The building on that land opened in 1935.", "article"),
    ]),
    ask("sign-ad", "hollywood-sign", sign1923, "The 1923 sign went up to advertise what?", ["A movie studio", "Hollywoodland real estate", "The 1932 Olympics", "Capitol Records"], 1, [
      read("Hollywood Sign Trust", signTrust, "A real-estate sign meant to last a year and a half.", "place"),
      read("The 1978 rebuild", signTrust, "What happened after the original fell apart.", "article"),
    ]),
    ask("sign-rebuild", "hollywood-sign", sign1978, "The Hollywood Sign Trust unveiled a rebuilt sign in which year?", ["1949", "1973", "1978", "2006"], 2, [
      read("Hollywood Sign Trust", signTrust, "Trust formed in 1978, new sign the same year.", "place"),
      read("Why it was built", signTrust, "The 1923 Hollywoodland version the rebuild replaced.", "article"),
    ]),
    ask("watts-name", "watts-towers", wattsName, "What did Simon Rodia call the Watts Towers?", ["Nuestro Pueblo", "The Hollywoodland", "Olvera Court", "The Jungle"], 0, [
      read("Watts Towers of Simon Rodia", watts, "Our Town, 1921 to 1954, one builder.", "place"),
      read("Visit the campus", wattsContact, "The arts center next to the towers, 1727 E. 107th Street.", "business"),
    ]),
    ask("watts-years", "watts-towers", wattsBuild, "Rodia's towers are held together without which shop technique?", ["Mosaic tile", "A welded inner frame", "Mortar", "Seashells"], 1, [
      read("How the towers stand", watts, "Rebar wired, then mesh, mortar, and a mosaic skin.", "article"),
      read("Campus programs", watts, "Tours, classes, and the September drum and jazz festivals.", "place"),
    ]),
    ask("bradbury-year", "bradbury", bradburyYear, "The Bradbury Building opened in which year?", ["1893", "1909", "1923", "1939"], 0, [
      read("Bradbury Building", bradbury, "1893, and still the oldest commercial building in the central city.", "place"),
      read("Who designed it", bradbury, "The Conservancy lays out the Hunt and Wyman argument.", "article"),
    ]),
    ask("bradbury-who", "bradbury", bradburyArchitect, "The Conservancy says credit for the Bradbury is argued between whom?", ["John and Donald Parkinson", "Sumner Hunt and George H. Wyman", "Welton Becket and Louis Naidorf", "Abbott Kinney and Charles Looff"], 1, [
      read("Bradbury Building", bradbury, "Hunt drew it. Wyman supervised. The file does not show a redesign.", "article"),
      read("Where it stands", bradbury, "304 South Broadway, a working office building.", "place"),
    ]),
    ask("union-date", "union-station", unionDate, "Los Angeles Union Station opened on which day?", ["May 15, 1935", "May 3, 1939", "September 9, 1909", "October 10, 2010"], 1, [
      read("Union Station is 80", unionMetro, "May 3, 1939, and the claim that it was the West's largest terminal.", "article"),
      read("Imperial Western Beer Company", unionMetro, "The old Harvey House in the station is this brewery now.", "business"),
    ]),
    ask("union-style", "union-station", unionDesign, "Union Station mixes Art Deco with which other style?", ["Spanish Colonial Revival", "Gothic Revival", "Streamline only", "Pueblo Deco only"], 0, [
      read("L.A. Union Station", unionConservancy, "Parkinson, Alameda Street, last of the grand stations.", "place"),
      read("Opening parade", unionMetro, "Half a million people and a parade down Alameda.", "article"),
    ]),
    ask("union-beer", "union-station", unionBeer, "The old Harvey House inside Union Station is now which business?", ["Pacific Park", "Imperial Western Beer Company", "Capitol Studios", "A CicLAvia office"], 1, [
      read("Harvey Girls to a brewery", unionMetro, "Metro names Imperial Western as the tenant of that room.", "business"),
      read("The station itself", unionConservancy, "Context for the building the brewery sits inside.", "place"),
    ]),
    ask("pier-open", "santa-monica-pier", pierOpen, "The Santa Monica Municipal Pier opened on which day?", ["July 4, 1905", "September 9, 1909", "May 3, 1939", "Easter Sunday 1930"], 1, [
      read("City pier history", pier, "A concrete pier built first for sanitation, opened in 1909.", "place"),
      read("Pacific Park", pacificPark, "The amusement park that works the pier now.", "business"),
    ]),
    ask("pier-horses", "santa-monica-pier", pierLooff, "How many hand-carved horses are on the 1922 Hippodrome carousel?", ["12", "24", "44", "100"], 2, [
      read("Looff and the carousel", pier, "1916 pleasure pier, 1922 carousel, 44 horses.", "article"),
      read("Pacific Park", pacificPark, "Rides on the same pier, including the solar wheel from 1996.", "business"),
    ]),
    ask("venice-open", "venice-canals", veniceOpen, "Abbot Kinney opened Venice of America on which day?", ["July 4, 1905", "September 9, 1909", "September 4, 1781", "October 10, 2010"], 0, [
      read("Venice Canals Association", canals, "July 4, 1905, and the crowd they count.", "place"),
      read("What is left", canals, "Most of Kinney's canals are streets. Six waterways remain.", "article"),
    ]),
    ask("venice-count", "venice-canals", veniceSix, "How many canals are in the historic district today?", ["2", "6", "16", "52"], 1, [
      read("Six canals", canals, "Length, width, the 1991-1993 rebuild, and the National Register number.", "place"),
      read("1905 opening", canals, "Why the water was dug in the first place.", "article"),
    ]),
    ask("lotus-species", "echo-park-lake", lotusSpecies, "The lotus in Echo Park Lake is which species?", ["Washingtonia robusta", "Jacaranda mimosifolia", "Nelumbo nucifera", "The Egyptian lotus"], 2, [
      read("Which lotus", lotusPark, "Nelumbo nucifera, and why the Egypt story does not fit.", "article"),
      read("How the bed was saved", lotusTimes, "The plants in the water now trace to a 2005 cutting.", "article"),
    ]),
    ask("lotus-count", "echo-park-lake", lotusRestore, "How many lotus plants from that 2005 cutting did the city buy back?", ["44", "376", "3,015", "1,600"], 1, [
      read("Salvation of the lotus bed", lotusTimes, "Randy McDonald, Reseda, and 376 plants.", "article"),
      read("Name the plant", lotusPark, "What those 376 plants actually are.", "article"),
    ]),
    ask("capitol-year", "capitol-records", capitolYear, "The Capitol Records Tower was completed in which year?", ["1939", "1956", "1978", "1996"], 1, [
      read("Capitol Records Tower", capitol, "First circular office tower, 1750 North Vine, Welton Becket and Associates.", "place"),
      read("Not a stack of records", capitol, "The Conservancy on the myth, and the Morse-code beacon.", "article"),
    ]),
    ask("capitol-light", "capitol-records", capitolMorse, "The beacon on the Capitol spire blinks what?", ["L.A. in semaphore", "HOLLYWOOD in Morse code", "The time in binary", "Capitol in flags"], 1, [
      read("Capitol Records Tower", capitol, "The beacon, and the reminder that the circle was not a pun.", "place"),
      read("Vine Street", capitol, "The tower as a record-label workplace, not a gift shop.", "article"),
    ]),
    ask("river-miles", "la-river", riverConcrete, "MacAdams wrote that concrete encased how much of the Los Angeles River?", ["All 52 miles", "All but 11 of 52 miles", "Only the harbor", "None of it"], 1, [
      read("A river, again", river, "The Army Corps, the concrete, and what the channel cost.", "article"),
      read("The last steelhead", river, "Same essay: a fish off a Glendale bridge in 1940.", "article"),
    ]),
    ask("river-fish", "la-river", riverFish, "MacAdams says the last steelhead was caught off a bridge in which city?", ["Long Beach", "Glendale", "Santa Monica", "Pasadena"], 1, [
      read("A river, again", river, "1940, Glendale, two years after that section was paved.", "article"),
      read("Miles of concrete", river, "The same piece on the 52-mile channel.", "article"),
    ]),
    ask("jacaranda-from", "jacaranda", jacarandaNative, "Los Angeles jacarandas, Jacaranda mimosifolia, are native to where?", ["The Los Angeles basin", "Brazil, Argentina, and Bolivia", "South Africa only", "Japan"], 1, [
      read("58,000 jacarandas", jacaranda, "Origin, the purple season, and Evan Meyer on wildlife.", "article"),
      read("Where the trees cluster", jacaranda, "West Los Angeles is one of the dense counts in that piece.", "place"),
    ]),
    ask("jacaranda-where", "jacaranda", jacarandaWest, "The Times counted 639 jacarandas per square mile in which area?", ["Watts", "West Los Angeles", "San Pedro", "The Valley floor"], 1, [
      read("Jacaranda map", jacaranda, "West Hollywood, West Los Angeles, Beverly Grove.", "article"),
      read("Not a local tree", jacaranda, "Same article: the species is South American.", "article"),
    ]),
    ask("ciclavia-first", "ciclavia", ciclaviaFirst, "The first CicLAvia was held on which day?", ["October 10, 2010", "July 4, 1905", "May 3, 1939", "June 5, 2013"], 0, [
      read("About CicLAvia", ciclavia, "Bogota's Ciclovia, then Heart of LA on October 10, 2010.", "place"),
      read("What a Sunday is", ciclaviaWhat, "Free, car-free, and never the same route forever.", "business"),
    ]),
    ask("ciclavia-do", "ciclavia", ciclaviaSunday, "CicLAvia Sundays close streets so people can do what?", ["Only drive classic cars", "Bike, skate, run, and play", "Tour film sets by bus", "Race speedboats"], 1, [
      read("What is CicLAvia?", ciclaviaWhat, "A one-day park. Always a Sunday. Free.", "business"),
      read("Sixteen years of routes", ciclavia, "The about page on miles opened since 2010. The pin on this map is only downtown.", "article"),
    ]),
    ask("olvera-open", "olvera", olveraOpen, "Olvera Street opened as a Mexican marketplace on which day?", ["September 4, 1781", "Easter Sunday 1930", "May 15, 1935", "July 4, 1905"], 1, [
      read("Olvera Street", olvera, "1877 rename, 1930 marketplace, family-owned shops.", "business"),
      read("Christine Sterling", olveraHistory, "The Avila Adobe condemnation notice and the market she opened.", "article"),
    ]),
    ask("pueblo-founding", "olvera", pueblo1781, "The city dates the founding of the pueblo to which day?", ["September 4, 1781", "July 4, 1905", "September 9, 1909", "May 3, 1939"], 0, [
      read("History of Los Angeles", cityHistory, "44 settlers, three heritages, one farming town.", "place"),
      read("El Pueblo today", olvera, "The monument, the plaza, and the market street beside it.", "business"),
    ]),
  ],
  events: [
    {
      id: "ciclavia-sundays",
      name: "CicLAvia",
      landmarkId: "ciclavia",
      summary: "Free Sunday open streets. The route changes. Reviewed against CicLAvia's own about and FAQ pages.",
      sourceUrl: ciclavia,
      reviewed: "2026-12-31",
    },
  ],
};
