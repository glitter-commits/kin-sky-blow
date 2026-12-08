export type Tool = {slug:string;name:string;category:string;description:string;inputs:string[];engine:string|null;display:string;enabled:boolean};
export const tools: Tool[] = [
  {
    "slug": "natal-birth-chart",
    "name": "Natal Birth Chart",
    "category": "Chart foundations",
    "description": "Explore natal birth chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": "chart",
    "display": "wheel",
    "enabled": true
  },
  {
    "slug": "big-three",
    "name": "Big Three",
    "category": "Chart foundations",
    "description": "Explore big three with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": "big3",
    "display": "table",
    "enabled": true
  },
  {
    "slug": "ascendant",
    "name": "Ascendant",
    "category": "Chart foundations",
    "description": "Explore ascendant with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": "asc",
    "display": "table",
    "enabled": true
  },
  {
    "slug": "sun-sign",
    "name": "Sun Sign",
    "category": "Chart foundations",
    "description": "Explore sun sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "moon-sign",
    "name": "Moon Sign",
    "category": "Chart foundations",
    "description": "Explore moon sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mercury-sign",
    "name": "Mercury Sign",
    "category": "Chart foundations",
    "description": "Explore mercury sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "venus-sign",
    "name": "Venus Sign",
    "category": "Chart foundations",
    "description": "Explore venus sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mars-sign",
    "name": "Mars Sign",
    "category": "Chart foundations",
    "description": "Explore mars sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "jupiter-sign",
    "name": "Jupiter Sign",
    "category": "Chart foundations",
    "description": "Explore jupiter sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "saturn-sign",
    "name": "Saturn Sign",
    "category": "Chart foundations",
    "description": "Explore saturn sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "uranus-sign",
    "name": "Uranus Sign",
    "category": "Chart foundations",
    "description": "Explore uranus sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "neptune-sign",
    "name": "Neptune Sign",
    "category": "Chart foundations",
    "description": "Explore neptune sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "pluto-sign",
    "name": "Pluto Sign",
    "category": "Chart foundations",
    "description": "Explore pluto sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "midheaven",
    "name": "Midheaven",
    "category": "Chart foundations",
    "description": "Explore midheaven with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "imum-coeli",
    "name": "Imum Coeli",
    "category": "Chart foundations",
    "description": "Explore imum coeli with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "descendant",
    "name": "Descendant",
    "category": "Chart foundations",
    "description": "Explore descendant with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "chart-ruler",
    "name": "Chart Ruler",
    "category": "Chart foundations",
    "description": "Explore chart ruler with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "dominant-planet",
    "name": "Dominant Planet",
    "category": "Chart foundations",
    "description": "Explore dominant planet with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "dominant-sign",
    "name": "Dominant Sign",
    "category": "Chart foundations",
    "description": "Explore dominant sign with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "dominant-house",
    "name": "Dominant House",
    "category": "Chart foundations",
    "description": "Explore dominant house with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "element-balance",
    "name": "Element Balance",
    "category": "Chart foundations",
    "description": "Explore element balance with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "modality-balance",
    "name": "Modality Balance",
    "category": "Chart foundations",
    "description": "Explore modality balance with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "polarity-balance",
    "name": "Polarity Balance",
    "category": "Chart foundations",
    "description": "Explore polarity balance with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "planetary-positions",
    "name": "Planetary Positions",
    "category": "Chart foundations",
    "description": "Explore planetary positions with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "house-cusps",
    "name": "House Cusps",
    "category": "Chart foundations",
    "description": "Explore house cusps with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "natal-aspects",
    "name": "Natal Aspects",
    "category": "Chart foundations",
    "description": "Explore natal aspects with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": "aspects",
    "display": "table",
    "enabled": true
  },
  {
    "slug": "aspect-grid",
    "name": "Aspect Grid",
    "category": "Chart foundations",
    "description": "Explore aspect grid with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "grand-trine",
    "name": "Grand Trine",
    "category": "Chart foundations",
    "description": "Explore grand trine with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "t-square",
    "name": "T-Square",
    "category": "Chart foundations",
    "description": "Explore t-square with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "grand-cross",
    "name": "Grand Cross",
    "category": "Chart foundations",
    "description": "Explore grand cross with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "yod",
    "name": "Yod",
    "category": "Chart foundations",
    "description": "Explore yod with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "kite-pattern",
    "name": "Kite Pattern",
    "category": "Chart foundations",
    "description": "Explore kite pattern with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mystic-rectangle",
    "name": "Mystic Rectangle",
    "category": "Chart foundations",
    "description": "Explore mystic rectangle with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "stellium-detector",
    "name": "Stellium Detector",
    "category": "Chart foundations",
    "description": "Explore stellium detector with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "chart-shape",
    "name": "Chart Shape",
    "category": "Chart foundations",
    "description": "Explore chart shape with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "decans",
    "name": "Decans",
    "category": "Chart foundations",
    "description": "Explore decans with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "essential-dignities",
    "name": "Essential Dignities",
    "category": "Chart foundations",
    "description": "Explore essential dignities with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "accidental-dignities",
    "name": "Accidental Dignities",
    "category": "Chart foundations",
    "description": "Explore accidental dignities with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "dispositor-tree",
    "name": "Dispositor Tree",
    "category": "Chart foundations",
    "description": "Explore dispositor tree with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mutual-reception",
    "name": "Mutual Reception",
    "category": "Chart foundations",
    "description": "Explore mutual reception with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "planetary-sect",
    "name": "Planetary Sect",
    "category": "Chart foundations",
    "description": "Explore planetary sect with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "critical-degrees",
    "name": "Critical Degrees",
    "category": "Chart foundations",
    "description": "Explore critical degrees with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "anaretic-degrees",
    "name": "Anaretic Degrees",
    "category": "Chart foundations",
    "description": "Explore anaretic degrees with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "house-system-comparison",
    "name": "House System Comparison",
    "category": "Chart foundations",
    "description": "Explore house system comparison with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "tropical-vs-sidereal-chart",
    "name": "Tropical vs Sidereal Chart",
    "category": "Chart foundations",
    "description": "Explore tropical vs sidereal chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "current-transits",
    "name": "Current Transits",
    "category": "Timing",
    "description": "Explore current transits with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": "transits",
    "display": "table",
    "enabled": true
  },
  {
    "slug": "personal-transit-calendar",
    "name": "Personal Transit Calendar",
    "category": "Timing",
    "description": "Explore personal transit calendar with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "transit-aspect-grid",
    "name": "Transit Aspect Grid",
    "category": "Timing",
    "description": "Explore transit aspect grid with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "solar-return",
    "name": "Solar Return",
    "category": "Timing",
    "description": "Explore solar return with Written in the Stars.",
    "inputs": [
      "birth",
      "year"
    ],
    "engine": "return",
    "display": "table",
    "enabled": true
  },
  {
    "slug": "lunar-return",
    "name": "Lunar Return",
    "category": "Timing",
    "description": "Explore lunar return with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mercury-return",
    "name": "Mercury Return",
    "category": "Timing",
    "description": "Explore mercury return with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "venus-return",
    "name": "Venus Return",
    "category": "Timing",
    "description": "Explore venus return with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mars-return",
    "name": "Mars Return",
    "category": "Timing",
    "description": "Explore mars return with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "jupiter-return",
    "name": "Jupiter Return",
    "category": "Timing",
    "description": "Explore jupiter return with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "saturn-return",
    "name": "Saturn Return",
    "category": "Timing",
    "description": "Explore saturn return with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "nodal-return",
    "name": "Nodal Return",
    "category": "Timing",
    "description": "Explore nodal return with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "secondary-progressions",
    "name": "Secondary Progressions",
    "category": "Timing",
    "description": "Explore secondary progressions with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "progressed-moon",
    "name": "Progressed Moon",
    "category": "Timing",
    "description": "Explore progressed moon with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "progressed-sun",
    "name": "Progressed Sun",
    "category": "Timing",
    "description": "Explore progressed sun with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "progressed-lunar-phase",
    "name": "Progressed Lunar Phase",
    "category": "Timing",
    "description": "Explore progressed lunar phase with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "solar-arc-directions",
    "name": "Solar Arc Directions",
    "category": "Timing",
    "description": "Explore solar arc directions with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "annual-profections",
    "name": "Annual Profections",
    "category": "Timing",
    "description": "Explore annual profections with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "monthly-profections",
    "name": "Monthly Profections",
    "category": "Timing",
    "description": "Explore monthly profections with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "zodiacal-releasing",
    "name": "Zodiacal Releasing",
    "category": "Timing",
    "description": "Explore zodiacal releasing with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "firdaria",
    "name": "Firdaria",
    "category": "Timing",
    "description": "Explore firdaria with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "moon-phase",
    "name": "Moon Phase",
    "category": "Timing",
    "description": "Explore moon phase with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": "moon",
    "display": "table",
    "enabled": true
  },
  {
    "slug": "moon-phase-at-birth",
    "name": "Moon Phase at Birth",
    "category": "Timing",
    "description": "Explore moon phase at birth with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lunar-calendar",
    "name": "Lunar Calendar",
    "category": "Timing",
    "description": "Explore lunar calendar with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "void-of-course-moon",
    "name": "Void-of-Course Moon",
    "category": "Timing",
    "description": "Explore void-of-course moon with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "planetary-retrogrades",
    "name": "Planetary Retrogrades",
    "category": "Timing",
    "description": "Explore planetary retrogrades with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mercury-retrograde-calendar",
    "name": "Mercury Retrograde Calendar",
    "category": "Timing",
    "description": "Explore mercury retrograde calendar with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "retrograde-shadow-periods",
    "name": "Retrograde Shadow Periods",
    "category": "Timing",
    "description": "Explore retrograde shadow periods with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "planetary-stations",
    "name": "Planetary Stations",
    "category": "Timing",
    "description": "Explore planetary stations with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "planetary-ingresses",
    "name": "Planetary Ingresses",
    "category": "Timing",
    "description": "Explore planetary ingresses with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "solar-eclipse-calendar",
    "name": "Solar Eclipse Calendar",
    "category": "Timing",
    "description": "Explore solar eclipse calendar with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lunar-eclipse-calendar",
    "name": "Lunar Eclipse Calendar",
    "category": "Timing",
    "description": "Explore lunar eclipse calendar with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "personal-eclipse-activations",
    "name": "Personal Eclipse Activations",
    "category": "Timing",
    "description": "Explore personal eclipse activations with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "saturn-cycle",
    "name": "Saturn Cycle",
    "category": "Timing",
    "description": "Explore saturn cycle with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "jupiter-cycle",
    "name": "Jupiter Cycle",
    "category": "Timing",
    "description": "Explore jupiter cycle with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "uranus-opposition",
    "name": "Uranus Opposition",
    "category": "Timing",
    "description": "Explore uranus opposition with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "neptune-square",
    "name": "Neptune Square",
    "category": "Timing",
    "description": "Explore neptune square with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "pluto-square",
    "name": "Pluto Square",
    "category": "Timing",
    "description": "Explore pluto square with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "saturn-square",
    "name": "Saturn Square",
    "category": "Timing",
    "description": "Explore saturn square with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "planetary-hours",
    "name": "Planetary Hours",
    "category": "Timing",
    "description": "Explore planetary hours with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "electional-astrology-finder",
    "name": "Electional Astrology Finder",
    "category": "Timing",
    "description": "Explore electional astrology finder with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "synastry-chart",
    "name": "Synastry Chart",
    "category": "Compatibility",
    "description": "Explore synastry chart with Written in the Stars.",
    "inputs": [
      "birth",
      "partner"
    ],
    "engine": "synastry",
    "display": "table",
    "enabled": true
  },
  {
    "slug": "composite-chart",
    "name": "Composite Chart",
    "category": "Compatibility",
    "description": "Explore composite chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "davison-relationship-chart",
    "name": "Davison Relationship Chart",
    "category": "Compatibility",
    "description": "Explore davison relationship chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "synastry-aspect-grid",
    "name": "Synastry Aspect Grid",
    "category": "Compatibility",
    "description": "Explore synastry aspect grid with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "synastry-house-overlays",
    "name": "Synastry House Overlays",
    "category": "Compatibility",
    "description": "Explore synastry house overlays with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "sun-sun-compatibility",
    "name": "Sun–Sun Compatibility",
    "category": "Compatibility",
    "description": "Explore sun–sun compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "moon-moon-compatibility",
    "name": "Moon–Moon Compatibility",
    "category": "Compatibility",
    "description": "Explore moon–moon compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "venus-mars-compatibility",
    "name": "Venus–Mars Compatibility",
    "category": "Compatibility",
    "description": "Explore venus–mars compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mercury-compatibility",
    "name": "Mercury Compatibility",
    "category": "Compatibility",
    "description": "Explore mercury compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "ascendant-compatibility",
    "name": "Ascendant Compatibility",
    "category": "Compatibility",
    "description": "Explore ascendant compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "element-compatibility",
    "name": "Element Compatibility",
    "category": "Compatibility",
    "description": "Explore element compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "modality-compatibility",
    "name": "Modality Compatibility",
    "category": "Compatibility",
    "description": "Explore modality compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "emotional-compatibility",
    "name": "Emotional Compatibility",
    "category": "Compatibility",
    "description": "Explore emotional compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "communication-compatibility",
    "name": "Communication Compatibility",
    "category": "Compatibility",
    "description": "Explore communication compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "romantic-attraction-aspects",
    "name": "Romantic Attraction Aspects",
    "category": "Compatibility",
    "description": "Explore romantic attraction aspects with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "saturn-relationship-aspects",
    "name": "Saturn Relationship Aspects",
    "category": "Compatibility",
    "description": "Explore saturn relationship aspects with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "pluto-relationship-aspects",
    "name": "Pluto Relationship Aspects",
    "category": "Compatibility",
    "description": "Explore pluto relationship aspects with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "neptune-relationship-aspects",
    "name": "Neptune Relationship Aspects",
    "category": "Compatibility",
    "description": "Explore neptune relationship aspects with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "uranus-relationship-aspects",
    "name": "Uranus Relationship Aspects",
    "category": "Compatibility",
    "description": "Explore uranus relationship aspects with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "nodal-synastry",
    "name": "Nodal Synastry",
    "category": "Compatibility",
    "description": "Explore nodal synastry with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "vertex-synastry",
    "name": "Vertex Synastry",
    "category": "Compatibility",
    "description": "Explore vertex synastry with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "juno-compatibility",
    "name": "Juno Compatibility",
    "category": "Compatibility",
    "description": "Explore juno compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "chiron-synastry",
    "name": "Chiron Synastry",
    "category": "Compatibility",
    "description": "Explore chiron synastry with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "progressed-synastry",
    "name": "Progressed Synastry",
    "category": "Compatibility",
    "description": "Explore progressed synastry with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "composite-transits",
    "name": "Composite Transits",
    "category": "Compatibility",
    "description": "Explore composite transits with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "chiron",
    "name": "Chiron",
    "category": "Asteroids & points",
    "description": "Explore chiron with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "chiron-return",
    "name": "Chiron Return",
    "category": "Asteroids & points",
    "description": "Explore chiron return with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "mean-black-moon-lilith",
    "name": "Mean Black Moon Lilith",
    "category": "Asteroids & points",
    "description": "Explore mean black moon lilith with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "true-black-moon-lilith",
    "name": "True Black Moon Lilith",
    "category": "Asteroids & points",
    "description": "Explore true black moon lilith with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "asteroid-lilith",
    "name": "Asteroid Lilith",
    "category": "Asteroids & points",
    "description": "Explore asteroid lilith with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "north-node",
    "name": "North Node",
    "category": "Asteroids & points",
    "description": "Explore north node with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "south-node",
    "name": "South Node",
    "category": "Asteroids & points",
    "description": "Explore south node with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "true-vs-mean-nodes",
    "name": "True vs Mean Nodes",
    "category": "Asteroids & points",
    "description": "Explore true vs mean nodes with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "ceres",
    "name": "Ceres",
    "category": "Asteroids & points",
    "description": "Explore ceres with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "pallas-athena",
    "name": "Pallas Athena",
    "category": "Asteroids & points",
    "description": "Explore pallas athena with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "juno",
    "name": "Juno",
    "category": "Asteroids & points",
    "description": "Explore juno with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "vesta",
    "name": "Vesta",
    "category": "Asteroids & points",
    "description": "Explore vesta with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "eros",
    "name": "Eros",
    "category": "Asteroids & points",
    "description": "Explore eros with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "psyche",
    "name": "Psyche",
    "category": "Asteroids & points",
    "description": "Explore psyche with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "amor",
    "name": "Amor",
    "category": "Asteroids & points",
    "description": "Explore amor with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "aphrodite",
    "name": "Aphrodite",
    "category": "Asteroids & points",
    "description": "Explore aphrodite with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "karma",
    "name": "Karma",
    "category": "Asteroids & points",
    "description": "Explore karma with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "nessus",
    "name": "Nessus",
    "category": "Asteroids & points",
    "description": "Explore nessus with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "pholus",
    "name": "Pholus",
    "category": "Asteroids & points",
    "description": "Explore pholus with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "eris",
    "name": "Eris",
    "category": "Asteroids & points",
    "description": "Explore eris with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "sedna",
    "name": "Sedna",
    "category": "Asteroids & points",
    "description": "Explore sedna with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "haumea",
    "name": "Haumea",
    "category": "Asteroids & points",
    "description": "Explore haumea with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "makemake",
    "name": "Makemake",
    "category": "Asteroids & points",
    "description": "Explore makemake with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "vertex",
    "name": "Vertex",
    "category": "Asteroids & points",
    "description": "Explore vertex with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "anti-vertex",
    "name": "Anti-Vertex",
    "category": "Asteroids & points",
    "description": "Explore anti-vertex with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "east-point",
    "name": "East Point",
    "category": "Asteroids & points",
    "description": "Explore east point with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "fixed-star-conjunctions",
    "name": "Fixed Star Conjunctions",
    "category": "Asteroids & points",
    "description": "Explore fixed star conjunctions with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "royal-fixed-stars",
    "name": "Royal Fixed Stars",
    "category": "Asteroids & points",
    "description": "Explore royal fixed stars with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "galactic-centre",
    "name": "Galactic Centre",
    "category": "Asteroids & points",
    "description": "Explore galactic centre with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "prenatal-syzygy",
    "name": "Prenatal Syzygy",
    "category": "Asteroids & points",
    "description": "Explore prenatal syzygy with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-fortune",
    "name": "Lot of Fortune",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of fortune with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-spirit",
    "name": "Lot of Spirit",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of spirit with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-eros",
    "name": "Lot of Eros",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of eros with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-necessity",
    "name": "Lot of Necessity",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of necessity with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-courage",
    "name": "Lot of Courage",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of courage with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-victory",
    "name": "Lot of Victory",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of victory with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-nemesis",
    "name": "Lot of Nemesis",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of nemesis with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-marriage",
    "name": "Lot of Marriage",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of marriage with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-children",
    "name": "Lot of Children",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of children with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-father",
    "name": "Lot of Father",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of father with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-mother",
    "name": "Lot of Mother",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of mother with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-siblings",
    "name": "Lot of Siblings",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of siblings with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-friends",
    "name": "Lot of Friends",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of friends with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-exaltation",
    "name": "Lot of Exaltation",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of exaltation with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-basis",
    "name": "Lot of Basis",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of basis with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-faith",
    "name": "Lot of Faith",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of faith with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-commerce",
    "name": "Lot of Commerce",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of commerce with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-travel",
    "name": "Lot of Travel",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of travel with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "lot-of-knowledge",
    "name": "Lot of Knowledge",
    "category": "Lots / Arabic parts",
    "description": "Explore lot of knowledge with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "custom-arabic-part-calculator",
    "name": "Custom Arabic Part Calculator",
    "category": "Lots / Arabic parts",
    "description": "Explore custom arabic part calculator with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "90-dial",
    "name": "90° Dial",
    "category": "Harmonics & Uranian",
    "description": "Explore 90° dial with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": "dial",
    "display": "dial",
    "enabled": true
  },
  {
    "slug": "45-dial",
    "name": "45° Dial",
    "category": "Harmonics & Uranian",
    "description": "Explore 45° dial with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "360-dial",
    "name": "360° Dial",
    "category": "Harmonics & Uranian",
    "description": "Explore 360° dial with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "planetary-midpoints",
    "name": "Planetary Midpoints",
    "category": "Harmonics & Uranian",
    "description": "Explore planetary midpoints with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "sun-moon-midpoint",
    "name": "Sun/Moon Midpoint",
    "category": "Harmonics & Uranian",
    "description": "Explore sun/moon midpoint with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "midpoint-trees",
    "name": "Midpoint Trees",
    "category": "Harmonics & Uranian",
    "description": "Explore midpoint trees with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "midpoint-aspect-grid",
    "name": "Midpoint Aspect Grid",
    "category": "Harmonics & Uranian",
    "description": "Explore midpoint aspect grid with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "planetary-pictures",
    "name": "Planetary Pictures",
    "category": "Harmonics & Uranian",
    "description": "Explore planetary pictures with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "fourth-harmonic-chart",
    "name": "Fourth Harmonic Chart",
    "category": "Harmonics & Uranian",
    "description": "Explore fourth harmonic chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "fifth-harmonic-chart",
    "name": "Fifth Harmonic Chart",
    "category": "Harmonics & Uranian",
    "description": "Explore fifth harmonic chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "seventh-harmonic-chart",
    "name": "Seventh Harmonic Chart",
    "category": "Harmonics & Uranian",
    "description": "Explore seventh harmonic chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "ninth-harmonic-chart",
    "name": "Ninth Harmonic Chart",
    "category": "Harmonics & Uranian",
    "description": "Explore ninth harmonic chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "custom-harmonic-chart",
    "name": "Custom Harmonic Chart",
    "category": "Harmonics & Uranian",
    "description": "Explore custom harmonic chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "cupido",
    "name": "Cupido",
    "category": "Harmonics & Uranian",
    "description": "Explore cupido with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "hades",
    "name": "Hades",
    "category": "Harmonics & Uranian",
    "description": "Explore hades with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "zeus",
    "name": "Zeus",
    "category": "Harmonics & Uranian",
    "description": "Explore zeus with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "kronos",
    "name": "Kronos",
    "category": "Harmonics & Uranian",
    "description": "Explore kronos with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "apollon",
    "name": "Apollon",
    "category": "Harmonics & Uranian",
    "description": "Explore apollon with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "admetos",
    "name": "Admetos",
    "category": "Harmonics & Uranian",
    "description": "Explore admetos with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "vulkanus-and-poseidon",
    "name": "Vulkanus and Poseidon",
    "category": "Harmonics & Uranian",
    "description": "Explore vulkanus and poseidon with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "life-path-number",
    "name": "Life Path Number",
    "category": "Numerology",
    "description": "Explore life path number with Written in the Stars.",
    "inputs": [
      "date"
    ],
    "engine": "life",
    "display": "table",
    "enabled": true
  },
  {
    "slug": "expression-number",
    "name": "Expression Number",
    "category": "Numerology",
    "description": "Explore expression number with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "soul-urge-number",
    "name": "Soul Urge Number",
    "category": "Numerology",
    "description": "Explore soul urge number with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "personality-number",
    "name": "Personality Number",
    "category": "Numerology",
    "description": "Explore personality number with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "birthday-number",
    "name": "Birthday Number",
    "category": "Numerology",
    "description": "Explore birthday number with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "maturity-number",
    "name": "Maturity Number",
    "category": "Numerology",
    "description": "Explore maturity number with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "personal-year",
    "name": "Personal Year",
    "category": "Numerology",
    "description": "Explore personal year with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "personal-month",
    "name": "Personal Month",
    "category": "Numerology",
    "description": "Explore personal month with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "personal-day",
    "name": "Personal Day",
    "category": "Numerology",
    "description": "Explore personal day with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "universal-year",
    "name": "Universal Year",
    "category": "Numerology",
    "description": "Explore universal year with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "universal-month",
    "name": "Universal Month",
    "category": "Numerology",
    "description": "Explore universal month with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "pinnacle-numbers",
    "name": "Pinnacle Numbers",
    "category": "Numerology",
    "description": "Explore pinnacle numbers with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "challenge-numbers",
    "name": "Challenge Numbers",
    "category": "Numerology",
    "description": "Explore challenge numbers with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "karmic-debt-numbers",
    "name": "Karmic Debt Numbers",
    "category": "Numerology",
    "description": "Explore karmic debt numbers with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "karmic-lesson-numbers",
    "name": "Karmic Lesson Numbers",
    "category": "Numerology",
    "description": "Explore karmic lesson numbers with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "hidden-passion-number",
    "name": "Hidden Passion Number",
    "category": "Numerology",
    "description": "Explore hidden passion number with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "balance-number",
    "name": "Balance Number",
    "category": "Numerology",
    "description": "Explore balance number with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "chaldean-numerology",
    "name": "Chaldean Numerology",
    "category": "Numerology",
    "description": "Explore chaldean numerology with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "numerology-compatibility",
    "name": "Numerology Compatibility",
    "category": "Numerology",
    "description": "Explore numerology compatibility with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  },
  {
    "slug": "complete-numerology-chart",
    "name": "Complete Numerology Chart",
    "category": "Numerology",
    "description": "Explore complete numerology chart with Written in the Stars.",
    "inputs": [
      "birth"
    ],
    "engine": null,
    "display": "table",
    "enabled": false
  }
];
