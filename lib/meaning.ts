/**
 * The words. Astrology is a symbolic language; these are starting points for
 * reflection, written to be read by a person rather than parsed by a machine.
 */
import type { Sign } from './astro';

export const SIGN: Record<Sign, { tagline: string; style: string; gifts: string; growth: string; keywords: string[] }> = {
  Aries: {
    tagline: 'the spark',
    style: 'direct, brave and quick to begin',
    gifts: 'You move first, say the honest thing, and bring energy into a room.',
    growth: 'Patience, and staying with things after the thrill of starting wears off.',
    keywords: ['courage', 'initiative', 'honesty', 'impatience'],
  },
  Taurus: {
    tagline: 'the garden',
    style: 'steady, sensual and loyal',
    gifts: 'You build things that last, notice beauty, and stay calm when others don’t.',
    growth: 'Letting go when something has run its course; change is not always loss.',
    keywords: ['stability', 'pleasure', 'patience', 'stubbornness'],
  },
  Gemini: {
    tagline: 'the conversation',
    style: 'curious, quick and playful',
    gifts: 'You connect ideas and people, and you can talk your way into (and out of) anything.',
    growth: 'Depth over breadth, now and then. Some questions want to be lived with.',
    keywords: ['curiosity', 'wit', 'versatility', 'restlessness'],
  },
  Cancer: {
    tagline: 'the home',
    style: 'protective, intuitive and tender',
    gifts: 'You remember what matters to people and make them feel held.',
    growth: 'Asking for care as easily as you give it, and not hiding inside the shell.',
    keywords: ['nurture', 'memory', 'loyalty', 'moodiness'],
  },
  Leo: {
    tagline: 'the stage',
    style: 'warm, generous and expressive',
    gifts: 'You light people up, lead with heart, and make life feel like an occasion.',
    growth: 'Shining without needing an audience; your worth isn’t up for a vote.',
    keywords: ['creativity', 'warmth', 'pride', 'play'],
  },
  Virgo: {
    tagline: 'the craft',
    style: 'precise, helpful and observant',
    gifts: 'You see what needs fixing and quietly fix it. Details are where you care.',
    growth: 'Being as kind to yourself as you are useful to others. Good enough is often enough.',
    keywords: ['skill', 'service', 'discernment', 'worry'],
  },
  Libra: {
    tagline: 'the bridge',
    style: 'graceful, fair-minded and relational',
    gifts: 'You see every side, make spaces lovely, and bring people together.',
    growth: 'Choosing, even when someone might be disappointed. Your own side counts too.',
    keywords: ['harmony', 'fairness', 'beauty', 'indecision'],
  },
  Scorpio: {
    tagline: 'the depths',
    style: 'intense, loyal and perceptive',
    gifts: 'You see beneath the surface, keep faith, and are not afraid of hard truths.',
    growth: 'Trusting enough to be seen; not every closeness is a risk.',
    keywords: ['depth', 'transformation', 'loyalty', 'control'],
  },
  Sagittarius: {
    tagline: 'the horizon',
    style: 'adventurous, candid and hopeful',
    gifts: 'You chase meaning, make people laugh, and widen everyone’s world a little.',
    growth: 'Following through, and remembering that blunt and honest aren’t the same thing.',
    keywords: ['freedom', 'faith', 'humour', 'overreach'],
  },
  Capricorn: {
    tagline: 'the mountain',
    style: 'ambitious, responsible and dry-witted',
    gifts: 'You take the long view, keep your word, and get better with age.',
    growth: 'Resting without earning it first. You are not only what you achieve.',
    keywords: ['discipline', 'mastery', 'integrity', 'rigidity'],
  },
  Aquarius: {
    tagline: 'the future',
    style: 'independent, inventive and principled',
    gifts: 'You think for yourself, care about the collective, and see what could be.',
    growth: 'Letting people close, not just letting them in on the idea.',
    keywords: ['originality', 'friendship', 'ideals', 'detachment'],
  },
  Pisces: {
    tagline: 'the ocean',
    style: 'imaginative, compassionate and porous',
    gifts: 'You feel what others feel, dream vividly, and forgive easily.',
    growth: 'Boundaries. Being kind to everyone includes being kind to you.',
    keywords: ['empathy', 'imagination', 'spirituality', 'escapism'],
  },
};

export const PLANET: Record<string, { theme: string; asks: string; short: string }> = {
  Sun: { theme: 'your core self — what you’re here to become', asks: 'What makes me feel most alive?', short: 'identity' },
  Moon: { theme: 'your feelings, needs and what makes you feel safe', asks: 'What do I need to feel at home?', short: 'emotions' },
  Mercury: { theme: 'how you think, learn and talk', asks: 'How do I make sense of things?', short: 'mind' },
  Venus: { theme: 'how you love, what you value and what you find beautiful', asks: 'What do I treasure?', short: 'love & values' },
  Mars: { theme: 'how you act, desire and stand up for yourself', asks: 'What do I go after, and how?', short: 'drive' },
  Jupiter: { theme: 'where you grow, find luck and look for meaning', asks: 'Where do I expand?', short: 'growth' },
  Saturn: { theme: 'where you meet limits, take responsibility and build mastery', asks: 'What am I learning to master?', short: 'structure' },
  Uranus: { theme: 'where you break the mould and need freedom', asks: 'Where must I be myself, no matter what?', short: 'change' },
  Neptune: { theme: 'where you dream, idealise and dissolve boundaries', asks: 'What do I long for?', short: 'dreams' },
  Pluto: { theme: 'where you face power, loss and deep transformation', asks: 'What am I being asked to let go of?', short: 'transformation' },
  NorthNode: { theme: 'the direction of growth that feels unfamiliar but right', asks: 'What am I growing towards?', short: 'direction' },
  SouthNode: { theme: 'the comfortable gifts and habits you can lean on (or hide in)', asks: 'What do I already know too well?', short: 'habit' },
  TrueNode: { theme: 'the direction of growth that feels unfamiliar but right', asks: 'What am I growing towards?', short: 'direction' },
  Lilith: { theme: 'the wild, unapologetic part of you that won’t be tamed', asks: 'What part of me refuses to shrink?', short: 'the untamed' },
  TrueLilith: { theme: 'the wild, unapologetic part of you that won’t be tamed', asks: 'What part of me refuses to shrink?', short: 'the untamed' },
  Asc: { theme: 'how you meet the world and how others first see you', asks: 'How do I walk into a room?', short: 'first impression' },
  MC: { theme: 'your public path, calling and reputation', asks: 'What do I want to be known for?', short: 'calling' },
  Dsc: { theme: 'what you seek and attract in close partners', asks: 'Who completes the picture?', short: 'partnership' },
  IC: { theme: 'your roots, home and private inner life', asks: 'Where do I come from?', short: 'roots' },
  Vertex: { theme: 'fated-feeling meetings and turning points', asks: 'Who changes my course?', short: 'encounters' },
  AntiVertex: { theme: 'how you show up in those fated meetings', asks: 'What do I bring to them?', short: 'encounters' },
  EastPoint: { theme: 'a second ascendant — your instinctive self-presentation', asks: 'Who am I before I think about it?', short: 'instinct' },
  Fortune: { theme: 'the body, circumstances and where things flow your way', asks: 'Where does life support me?', short: 'fortune' },
  Spirit: { theme: 'your will, intentions and the work of the mind', asks: 'What do I choose to pursue?', short: 'purpose' },
  // Asteroids, centaurs and dwarf planets
  Chiron: { theme: 'your deepest wound, and the wisdom you find by tending it', asks: 'Where do I hurt, and what has it taught me?', short: 'healing' },
  Ceres: { theme: 'how you nurture, and how you need to be cared for', asks: 'What makes me feel looked after?', short: 'nurture' },
  Pallas: { theme: 'your strategic mind — seeing patterns and solving problems creatively', asks: 'How do I see the whole picture?', short: 'strategy' },
  Juno: { theme: 'what you need from a committed partnership', asks: 'What makes a promise feel safe to me?', short: 'commitment' },
  Vesta: { theme: 'what you devote yourself to, and how you keep your inner flame lit', asks: 'What is sacred to me?', short: 'devotion' },
  Psyche: { theme: 'your soul’s sensitivity and longing for deep connection', asks: 'Where do I feel most seen?', short: 'soul' },
  Eros: { theme: 'passion, desire and what makes you feel truly alive', asks: 'What lights me up?', short: 'passion' },
  AsteroidLilith: { theme: 'the part of you that refuses to be silenced or made smaller', asks: 'Where do I insist on being myself?', short: 'independence' },
  Amor: { theme: 'warm, unconditional, friendly love that asks for nothing back', asks: 'How do I care without conditions?', short: 'kindness' },
  Aphrodite: { theme: 'beauty, attraction and the pleasure you take in being drawn to someone', asks: 'What do I find irresistible?', short: 'attraction' },
  Karma: { theme: 'patterns that repeat until you notice them, and the choice to do it differently', asks: 'What keeps coming back for me?', short: 'patterns' },
  Pholus: { theme: 'small actions that set big changes moving — lifting the lid on something', asks: 'What have I set in motion?', short: 'catalyst' },
  Nessus: { theme: 'cycles of harm and the moment you decide they end with you', asks: 'Where do I draw the line?', short: 'accountability' },
  Eris: { theme: 'fighting for what gets overlooked, and the courage to stir things up', asks: 'What will I stand up for?', short: 'disruption' },
  Sedna: { theme: 'slow, deep, ancestral themes and what survives in the cold', asks: 'What have I carried from before me?', short: 'depth' },
  Haumea: { theme: 'rebirth, fertility and your capacity to start again', asks: 'What keeps growing back?', short: 'renewal' },
  Makemake: { theme: 'resourcefulness and your connection to the natural world', asks: 'How do I make something from very little?', short: 'resourcefulness' },
  // Uranian (Hamburg School) hypothetical points
  Cupido: { theme: 'family, belonging, art and the groups you feel part of', asks: 'Where do I belong?', short: 'belonging' },
  Hades: { theme: 'what is hidden, neglected or worn out — and the past you clear away', asks: 'What needs tidying up or letting go?', short: 'the hidden' },
  Zeus: { theme: 'directed energy, creative drive and purposeful action', asks: 'Where do I aim my fire?', short: 'directed will' },
  Kronos: { theme: 'authority, expertise and standing above the ordinary', asks: 'Where am I the expert?', short: 'mastery' },
  Apollon: { theme: 'expansion, breadth, success and many-sidedness', asks: 'Where can I spread out?', short: 'expansion' },
  Admetos: { theme: 'depth, endurance, slowing down and getting to the root', asks: 'Where do I hold steady?', short: 'endurance' },
  Vulkanus: { theme: 'immense force and the power to push through', asks: 'Where is my strength greatest?', short: 'force' },
  Poseidon: { theme: 'spiritual clarity, ideas and seeing the truth of things', asks: 'What do I see clearly?', short: 'clarity' },
};

export const HOUSE: { name: string; area: string }[] = [
  { name: 'Self', area: 'your body, appearance and the way you start things' },
  { name: 'Resources', area: 'money, possessions, self-worth and what you can rely on' },
  { name: 'Communication', area: 'siblings, neighbours, short trips, learning and everyday talk' },
  { name: 'Home', area: 'family, roots, home and the private foundations of your life' },
  { name: 'Pleasure', area: 'creativity, romance, children, play and joy' },
  { name: 'Health & work', area: 'daily routines, health, pets and the work you do with your hands' },
  { name: 'Partnership', area: 'marriage, close partners, open rivals and one-to-one relationships' },
  { name: 'Intimacy', area: 'shared resources, intimacy, inheritance, endings and deep change' },
  { name: 'Meaning', area: 'travel, study, belief, publishing and the search for meaning' },
  { name: 'Career', area: 'vocation, reputation, ambition and your public role' },
  { name: 'Community', area: 'friends, groups, hopes, networks and the future you’re building' },
  { name: 'The unseen', area: 'solitude, rest, the subconscious, secrets and quiet healing' },
];
export const houseLine = (n: number) => `${ordinal(n)} house — ${HOUSE[n - 1].area}`;

export const ASPECT: Record<string, { verb: string; feel: string }> = {
  Conjunction: { verb: 'merges with', feel: 'These two work as one. Powerful, hard to separate, and very “you”.' },
  Sextile: { verb: 'supports', feel: 'A friendly opportunity. It helps when you take the first step.' },
  Square: { verb: 'challenges', feel: 'Friction that pushes you to grow. Uncomfortable, but often where your drive comes from.' },
  Trine: { verb: 'flows with', feel: 'An easy, natural gift. So easy you might take it for granted.' },
  Opposition: { verb: 'pulls against', feel: 'A see-saw. You learn balance, often through other people.' },
  Quincunx: { verb: 'needs adjusting with', feel: 'These two don’t speak the same language. Small, ongoing adjustments help.' },
  'Semi-sextile': { verb: 'nudges', feel: 'A subtle link that grows with attention.' },
  'Semi-square': { verb: 'irritates', feel: 'A low-level itch that keeps you moving.' },
  Sesquiquadrate: { verb: 'agitates', feel: 'A restless tension that wants an outlet.' },
};

export const ELEMENT: Record<string, { gist: string; lots: string; little: string }> = {
  Fire: { gist: 'spirit, enthusiasm and action', lots: 'You run on inspiration. Warm, bold and quick to act — remember to refuel.', little: 'You may need to borrow courage on purpose: movement, sunlight, people who light you up.' },
  Earth: { gist: 'body, practicality and the material world', lots: 'You’re grounded and capable. You trust what you can touch and build.', little: 'Practical routines may not come naturally. Small rituals and time in your body help.' },
  Air: { gist: 'mind, ideas and connection', lots: 'You live in ideas and conversation, and see patterns others miss.', little: 'You may feel things before you can explain them. Writing or talking it out helps.' },
  Water: { gist: 'feeling, intuition and bonding', lots: 'You feel deeply and read the emotional weather of a room instantly.', little: 'Feelings may arrive late or sideways. Give them time and a safe place to land.' },
};

export const MODALITY: Record<string, { gist: string; lots: string }> = {
  Cardinal: { gist: 'starting things', lots: 'You’re an initiator — you like to get things moving.' },
  Fixed: { gist: 'sustaining things', lots: 'You’re a sustainer — loyal, persistent and hard to knock off course.' },
  Mutable: { gist: 'adapting and finishing things', lots: 'You’re an adapter — flexible, responsive and good at transitions.' },
};

export const PHASE_MEANING: Record<string, string> = {
  'New Moon': 'A dark, quiet beginning. Good for setting intentions and planting seeds you can’t see yet.',
  'Waxing Crescent': 'The first sliver of light. Momentum is fragile — protect new plans and take small steps.',
  'First Quarter': 'A crossroads. Obstacles show up so you can commit. Act, decide, push through.',
  'Waxing Gibbous': 'Almost there. Refine, adjust, and keep going.',
  'Full Moon': 'Everything is lit up. Feelings run high, results show, things come to a head.',
  'Waning Gibbous': 'Share what you learned. Gratitude, teaching, giving back.',
  'Last Quarter': 'Clear out what didn’t work. Release, forgive, tidy up.',
  'Waning Crescent': 'Rest. The cycle is ending; dream, reflect and recover before the next one.',
};

export const BIRTH_PHASE: Record<string, string> = {
  'New Moon': 'You’re a natural starter, driven by instinct and a sense of new possibilities — even if you can’t always explain why.',
  'Waxing Crescent': 'You push forward against the pull of the past. Determined, hopeful, building something new.',
  'First Quarter': 'You’re a doer who thrives on challenge and decisive action. Crisis brings out your best.',
  'Waxing Gibbous': 'You’re a refiner, always asking how something could be better. Growth through analysis and devotion.',
  'Full Moon': 'You see clearly through relationships and reflection. Life is about bringing things into balance and full awareness.',
  'Waning Gibbous': 'You’re a natural teacher and sharer. You want what you’ve learned to mean something to others.',
  'Last Quarter': 'You question the old ways and reorient. A quiet reformer with strong convictions.',
  'Waning Crescent': 'You’re a visionary at the end of a cycle — wise, reflective, preparing the way for what comes next.',
};

export const NUMBER: Record<number, { title: string; gist: string; light: string; shadow: string }> = {
  1: { title: 'The Pioneer', gist: 'independence, leadership and new beginnings', light: 'Self-starting, original, brave.', shadow: 'Going it alone when you don’t have to.' },
  2: { title: 'The Peacemaker', gist: 'partnership, sensitivity and cooperation', light: 'Diplomatic, intuitive, kind.', shadow: 'Shrinking to keep the peace.' },
  3: { title: 'The Communicator', gist: 'expression, creativity and joy', light: 'Expressive, funny, inspiring.', shadow: 'Scattering your energy, or hiding hurt behind charm.' },
  4: { title: 'The Builder', gist: 'stability, hard work and foundations', light: 'Reliable, practical, loyal.', shadow: 'Rigidity; mistaking control for safety.' },
  5: { title: 'The Adventurer', gist: 'freedom, change and experience', light: 'Adaptable, curious, alive.', shadow: 'Restlessness; leaving before it gets real.' },
  6: { title: 'The Nurturer', gist: 'love, responsibility and home', light: 'Caring, generous, devoted.', shadow: 'Over-giving, or needing to be needed.' },
  7: { title: 'The Seeker', gist: 'insight, solitude and inner wisdom', light: 'Thoughtful, perceptive, spiritual.', shadow: 'Withdrawing; trusting no one.' },
  8: { title: 'The Powerhouse', gist: 'ambition, authority and material mastery', light: 'Capable, strategic, resilient.', shadow: 'Measuring your worth only by results.' },
  9: { title: 'The Humanitarian', gist: 'compassion, completion and the big picture', light: 'Wise, generous, idealistic.', shadow: 'Martyrdom; holding on to what has ended.' },
  11: { title: 'The Intuitive (master number)', gist: 'inspiration, sensitivity and spiritual insight', light: 'Visionary, inspiring, deeply perceptive.', shadow: 'Nervous energy and self-doubt.' },
  22: { title: 'The Master Builder (master number)', gist: 'turning big visions into real, lasting things', light: 'Practical visionary, capable of large-scale work.', shadow: 'Pressure to live up to your own potential.' },
  33: { title: 'The Master Teacher (master number)', gist: 'compassionate service and healing', light: 'Selfless, nurturing, uplifting.', shadow: 'Carrying everyone’s burdens.' },
};

export const PERSONAL_YEAR: Record<number, string> = {
  1: 'A fresh start. Plant seeds, begin things, back yourself.',
  2: 'Slow growth and partnership. Patience, cooperation, listening.',
  3: 'Expression and social life. Create, connect, enjoy yourself.',
  4: 'Foundations. Work steadily, get organised, build structure.',
  5: 'Change and freedom. Travel, experiment, expect the unexpected.',
  6: 'Home and responsibility. Family, love, commitments and care.',
  7: 'Reflection. Study, rest, go inward and trust your intuition.',
  8: 'Harvest and power. Career, money and recognition come into focus.',
  9: 'Completion. Finish, release and make room for the next cycle.',
  11: 'Heightened intuition (a master 2 year). Inspiration — and sensitivity.',
  22: 'Big building (a master 4 year). Lay foundations for something that lasts.',
  33: 'Service and healing (a master 6 year).',
};

export const RULERS: Record<Sign, { traditional: string; modern: string }> = {
  Aries: { traditional: 'Mars', modern: 'Mars' },
  Taurus: { traditional: 'Venus', modern: 'Venus' },
  Gemini: { traditional: 'Mercury', modern: 'Mercury' },
  Cancer: { traditional: 'Moon', modern: 'Moon' },
  Leo: { traditional: 'Sun', modern: 'Sun' },
  Virgo: { traditional: 'Mercury', modern: 'Mercury' },
  Libra: { traditional: 'Venus', modern: 'Venus' },
  Scorpio: { traditional: 'Mars', modern: 'Pluto' },
  Sagittarius: { traditional: 'Jupiter', modern: 'Jupiter' },
  Capricorn: { traditional: 'Saturn', modern: 'Saturn' },
  Aquarius: { traditional: 'Saturn', modern: 'Uranus' },
  Pisces: { traditional: 'Jupiter', modern: 'Neptune' },
};

// ---------------------------------------------------------------------------
// Small sentence builders
// ---------------------------------------------------------------------------

export function ordinal(n: number) {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export const article = (word: string) => (/^[AEIOU]/i.test(word) ? 'an' : 'a');

/** "Your Venus in Scorpio: how you love... — intense, loyal and perceptive." */
export function placementLine(key: string, sign: Sign) {
  const p = PLANET[key];
  const s = SIGN[sign];
  if (!p) return `${sign}: ${s.style}.`;
  return `${capitalise(p.theme)} takes on ${sign}’s colouring: ${s.style}.`;
}

export function aspectLine(a: string, b: string, type: string) {
  const pa = PLANET[a]?.short ?? a;
  const pb = PLANET[b]?.short ?? b;
  const x = ASPECT[type];
  return `Your ${pa} ${x?.verb ?? 'meets'} your ${pb}. ${x?.feel ?? ''}`.trim();
}

export const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const list = (items: string[]) =>
  items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
