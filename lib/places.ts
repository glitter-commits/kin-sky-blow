import type { Place } from './astro';

/**
 * A small built-in atlas so the app works offline. Coordinates are city
 * centres, rounded to two decimals (about a kilometre), which is plenty for a
 * birth chart. Worldwide search uses Open-Meteo's free geocoder.
 */
const RAW: [string, number, number, string][] = [
  // Oceania
  ['Melbourne, Australia', -37.81, 144.96, 'Australia/Melbourne'],
  ['Sydney, Australia', -33.87, 151.21, 'Australia/Sydney'],
  ['Brisbane, Australia', -27.47, 153.03, 'Australia/Brisbane'],
  ['Perth, Australia', -31.95, 115.86, 'Australia/Perth'],
  ['Adelaide, Australia', -34.93, 138.6, 'Australia/Adelaide'],
  ['Hobart, Australia', -42.88, 147.33, 'Australia/Hobart'],
  ['Canberra, Australia', -35.28, 149.13, 'Australia/Sydney'],
  ['Darwin, Australia', -12.46, 130.84, 'Australia/Darwin'],
  ['Gold Coast, Australia', -28.02, 153.4, 'Australia/Brisbane'],
  ['Geelong, Australia', -38.15, 144.36, 'Australia/Melbourne'],
  ['Newcastle, Australia', -32.93, 151.78, 'Australia/Sydney'],
  ['Cairns, Australia', -16.92, 145.77, 'Australia/Brisbane'],
  ['Auckland, New Zealand', -36.85, 174.76, 'Pacific/Auckland'],
  ['Wellington, New Zealand', -41.29, 174.78, 'Pacific/Auckland'],
  ['Christchurch, New Zealand', -43.53, 172.64, 'Pacific/Auckland'],
  ['Suva, Fiji', -18.14, 178.44, 'Pacific/Fiji'],
  ['Honolulu, USA', 21.31, -157.86, 'Pacific/Honolulu'],
  // Asia
  ['Tokyo, Japan', 35.68, 139.69, 'Asia/Tokyo'],
  ['Osaka, Japan', 34.69, 135.5, 'Asia/Tokyo'],
  ['Seoul, South Korea', 37.57, 126.98, 'Asia/Seoul'],
  ['Beijing, China', 39.9, 116.41, 'Asia/Shanghai'],
  ['Shanghai, China', 31.23, 121.47, 'Asia/Shanghai'],
  ['Hong Kong', 22.32, 114.17, 'Asia/Hong_Kong'],
  ['Taipei, Taiwan', 25.03, 121.57, 'Asia/Taipei'],
  ['Manila, Philippines', 14.6, 120.98, 'Asia/Manila'],
  ['Singapore', 1.35, 103.82, 'Asia/Singapore'],
  ['Kuala Lumpur, Malaysia', 3.14, 101.69, 'Asia/Kuala_Lumpur'],
  ['Jakarta, Indonesia', -6.21, 106.85, 'Asia/Jakarta'],
  ['Denpasar (Bali), Indonesia', -8.65, 115.22, 'Asia/Makassar'],
  ['Bangkok, Thailand', 13.76, 100.5, 'Asia/Bangkok'],
  ['Ho Chi Minh City, Vietnam', 10.82, 106.63, 'Asia/Ho_Chi_Minh'],
  ['Hanoi, Vietnam', 21.03, 105.85, 'Asia/Bangkok'],
  ['Dhaka, Bangladesh', 23.81, 90.41, 'Asia/Dhaka'],
  ['Kolkata, India', 22.57, 88.36, 'Asia/Kolkata'],
  ['Delhi, India', 28.61, 77.21, 'Asia/Kolkata'],
  ['Mumbai, India', 19.08, 72.88, 'Asia/Kolkata'],
  ['Bengaluru, India', 12.97, 77.59, 'Asia/Kolkata'],
  ['Chennai, India', 13.08, 80.27, 'Asia/Kolkata'],
  ['Hyderabad, India', 17.39, 78.49, 'Asia/Kolkata'],
  ['Kathmandu, Nepal', 27.72, 85.32, 'Asia/Kathmandu'],
  ['Colombo, Sri Lanka', 6.93, 79.86, 'Asia/Colombo'],
  ['Karachi, Pakistan', 24.86, 67.0, 'Asia/Karachi'],
  ['Lahore, Pakistan', 31.55, 74.34, 'Asia/Karachi'],
  ['Dubai, UAE', 25.2, 55.27, 'Asia/Dubai'],
  ['Abu Dhabi, UAE', 24.45, 54.38, 'Asia/Dubai'],
  ['Doha, Qatar', 25.29, 51.53, 'Asia/Qatar'],
  ['Riyadh, Saudi Arabia', 24.71, 46.68, 'Asia/Riyadh'],
  ['Tehran, Iran', 35.69, 51.39, 'Asia/Tehran'],
  ['Baghdad, Iraq', 33.31, 44.36, 'Asia/Baghdad'],
  ['Tel Aviv, Israel', 32.09, 34.78, 'Asia/Jerusalem'],
  ['Jerusalem', 31.77, 35.21, 'Asia/Jerusalem'],
  ['Beirut, Lebanon', 33.89, 35.5, 'Asia/Beirut'],
  ['Istanbul, Türkiye', 41.01, 28.98, 'Europe/Istanbul'],
  ['Ankara, Türkiye', 39.93, 32.86, 'Europe/Istanbul'],
  ['Tashkent, Uzbekistan', 41.3, 69.24, 'Asia/Tashkent'],
  ['Almaty, Kazakhstan', 43.24, 76.89, 'Asia/Almaty'],
  // Europe
  ['London, UK', 51.51, -0.13, 'Europe/London'],
  ['Manchester, UK', 53.48, -2.24, 'Europe/London'],
  ['Birmingham, UK', 52.49, -1.89, 'Europe/London'],
  ['Glasgow, UK', 55.86, -4.25, 'Europe/London'],
  ['Edinburgh, UK', 55.95, -3.19, 'Europe/London'],
  ['Cardiff, UK', 51.48, -3.18, 'Europe/London'],
  ['Belfast, UK', 54.6, -5.93, 'Europe/London'],
  ['Dublin, Ireland', 53.35, -6.26, 'Europe/Dublin'],
  ['Paris, France', 48.86, 2.35, 'Europe/Paris'],
  ['Lyon, France', 45.76, 4.84, 'Europe/Paris'],
  ['Marseille, France', 43.3, 5.37, 'Europe/Paris'],
  ['Brussels, Belgium', 50.85, 4.35, 'Europe/Brussels'],
  ['Amsterdam, Netherlands', 52.37, 4.9, 'Europe/Amsterdam'],
  ['Berlin, Germany', 52.52, 13.4, 'Europe/Berlin'],
  ['Hamburg, Germany', 53.55, 9.99, 'Europe/Berlin'],
  ['Munich, Germany', 48.14, 11.58, 'Europe/Berlin'],
  ['Frankfurt, Germany', 50.11, 8.68, 'Europe/Berlin'],
  ['Cologne, Germany', 50.94, 6.96, 'Europe/Berlin'],
  ['Zurich, Switzerland', 47.38, 8.54, 'Europe/Zurich'],
  ['Geneva, Switzerland', 46.2, 6.14, 'Europe/Zurich'],
  ['Vienna, Austria', 48.21, 16.37, 'Europe/Vienna'],
  ['Prague, Czechia', 50.08, 14.44, 'Europe/Prague'],
  ['Warsaw, Poland', 52.23, 21.01, 'Europe/Warsaw'],
  ['Kraków, Poland', 50.06, 19.94, 'Europe/Warsaw'],
  ['Budapest, Hungary', 47.5, 19.04, 'Europe/Budapest'],
  ['Copenhagen, Denmark', 55.68, 12.57, 'Europe/Copenhagen'],
  ['Stockholm, Sweden', 59.33, 18.07, 'Europe/Stockholm'],
  ['Oslo, Norway', 59.91, 10.75, 'Europe/Oslo'],
  ['Helsinki, Finland', 60.17, 24.94, 'Europe/Helsinki'],
  ['Reykjavík, Iceland', 64.15, -21.94, 'Atlantic/Reykjavik'],
  ['Madrid, Spain', 40.42, -3.7, 'Europe/Madrid'],
  ['Barcelona, Spain', 41.39, 2.17, 'Europe/Madrid'],
  ['Seville, Spain', 37.39, -5.98, 'Europe/Madrid'],
  ['Lisbon, Portugal', 38.72, -9.14, 'Europe/Lisbon'],
  ['Porto, Portugal', 41.15, -8.61, 'Europe/Lisbon'],
  ['Rome, Italy', 41.9, 12.5, 'Europe/Rome'],
  ['Milan, Italy', 45.46, 9.19, 'Europe/Rome'],
  ['Naples, Italy', 40.85, 14.27, 'Europe/Rome'],
  ['Athens, Greece', 37.98, 23.73, 'Europe/Athens'],
  ['Bucharest, Romania', 44.43, 26.1, 'Europe/Bucharest'],
  ['Sofia, Bulgaria', 42.7, 23.32, 'Europe/Sofia'],
  ['Belgrade, Serbia', 44.79, 20.45, 'Europe/Belgrade'],
  ['Zagreb, Croatia', 45.81, 15.98, 'Europe/Zagreb'],
  ['Kyiv, Ukraine', 50.45, 30.52, 'Europe/Kyiv'],
  ['Moscow, Russia', 55.76, 37.62, 'Europe/Moscow'],
  ['Saint Petersburg, Russia', 59.93, 30.34, 'Europe/Moscow'],
  // Africa
  ['Cairo, Egypt', 30.04, 31.24, 'Africa/Cairo'],
  ['Casablanca, Morocco', 33.57, -7.59, 'Africa/Casablanca'],
  ['Lagos, Nigeria', 6.52, 3.38, 'Africa/Lagos'],
  ['Accra, Ghana', 5.6, -0.19, 'Africa/Accra'],
  ['Nairobi, Kenya', -1.29, 36.82, 'Africa/Nairobi'],
  ['Addis Ababa, Ethiopia', 9.03, 38.74, 'Africa/Addis_Ababa'],
  ['Johannesburg, South Africa', -26.2, 28.05, 'Africa/Johannesburg'],
  ['Cape Town, South Africa', -33.92, 18.42, 'Africa/Johannesburg'],
  ['Durban, South Africa', -29.86, 31.03, 'Africa/Johannesburg'],
  ['Harare, Zimbabwe', -17.83, 31.05, 'Africa/Harare'],
  // Americas
  ['New York, USA', 40.71, -74.01, 'America/New_York'],
  ['Boston, USA', 42.36, -71.06, 'America/New_York'],
  ['Philadelphia, USA', 39.95, -75.17, 'America/New_York'],
  ['Washington DC, USA', 38.91, -77.04, 'America/New_York'],
  ['Atlanta, USA', 33.75, -84.39, 'America/New_York'],
  ['Miami, USA', 25.76, -80.19, 'America/New_York'],
  ['Detroit, USA', 42.33, -83.05, 'America/Detroit'],
  ['Chicago, USA', 41.88, -87.63, 'America/Chicago'],
  ['Houston, USA', 29.76, -95.37, 'America/Chicago'],
  ['Dallas, USA', 32.78, -96.8, 'America/Chicago'],
  ['Austin, USA', 30.27, -97.74, 'America/Chicago'],
  ['New Orleans, USA', 29.95, -90.07, 'America/Chicago'],
  ['Minneapolis, USA', 44.98, -93.27, 'America/Chicago'],
  ['Denver, USA', 39.74, -104.99, 'America/Denver'],
  ['Phoenix, USA', 33.45, -112.07, 'America/Phoenix'],
  ['Salt Lake City, USA', 40.76, -111.89, 'America/Denver'],
  ['Las Vegas, USA', 36.17, -115.14, 'America/Los_Angeles'],
  ['Los Angeles, USA', 34.05, -118.24, 'America/Los_Angeles'],
  ['San Diego, USA', 32.72, -117.16, 'America/Los_Angeles'],
  ['San Francisco, USA', 37.77, -122.42, 'America/Los_Angeles'],
  ['Seattle, USA', 47.61, -122.33, 'America/Los_Angeles'],
  ['Portland, USA', 45.52, -122.68, 'America/Los_Angeles'],
  ['Anchorage, USA', 61.22, -149.9, 'America/Anchorage'],
  ['Toronto, Canada', 43.65, -79.38, 'America/Toronto'],
  ['Montréal, Canada', 45.5, -73.57, 'America/Toronto'],
  ['Ottawa, Canada', 45.42, -75.7, 'America/Toronto'],
  ['Vancouver, Canada', 49.28, -123.12, 'America/Vancouver'],
  ['Calgary, Canada', 51.05, -114.07, 'America/Edmonton'],
  ['Winnipeg, Canada', 49.9, -97.14, 'America/Winnipeg'],
  ['Halifax, Canada', 44.65, -63.58, 'America/Halifax'],
  ['Mexico City, Mexico', 19.43, -99.13, 'America/Mexico_City'],
  ['Guadalajara, Mexico', 20.67, -103.35, 'America/Mexico_City'],
  ['Havana, Cuba', 23.11, -82.37, 'America/Havana'],
  ['Kingston, Jamaica', 17.97, -76.79, 'America/Jamaica'],
  ['San Juan, Puerto Rico', 18.47, -66.11, 'America/Puerto_Rico'],
  ['Bogotá, Colombia', 4.71, -74.07, 'America/Bogota'],
  ['Lima, Peru', -12.05, -77.04, 'America/Lima'],
  ['Quito, Ecuador', -0.18, -78.47, 'America/Guayaquil'],
  ['Caracas, Venezuela', 10.48, -66.9, 'America/Caracas'],
  ['Santiago, Chile', -33.45, -70.67, 'America/Santiago'],
  ['Buenos Aires, Argentina', -34.6, -58.38, 'America/Argentina/Buenos_Aires'],
  ['Montevideo, Uruguay', -34.9, -56.16, 'America/Montevideo'],
  ['São Paulo, Brazil', -23.55, -46.63, 'America/Sao_Paulo'],
  ['Rio de Janeiro, Brazil', -22.91, -43.17, 'America/Sao_Paulo'],
  ['Brasília, Brazil', -15.79, -47.88, 'America/Sao_Paulo'],
];

export const PLACES: Place[] = RAW.map(([name, lat, lon, tz]) => ({ name, lat, lon, tz }));

const simplify = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function searchPlaces(q: string, limit = 8): Place[] {
  const query = simplify(q.trim());
  if (!query) return [];
  const starts = PLACES.filter((p) => simplify(p.name).startsWith(query));
  const contains = PLACES.filter((p) => !starts.includes(p) && simplify(p.name).includes(query));
  return [...starts, ...contains].slice(0, limit);
}

type GeoResult = { name: string; latitude: number; longitude: number; timezone?: string; country?: string; admin1?: string };

/** Worldwide search via Open-Meteo (free, no key). Only the typed place name is sent. */
export async function searchWorldwide(q: string): Promise<Place[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?count=8&language=en&format=json&name=${encodeURIComponent(q.trim())}`;
  const res = await fetch(url);
  if (!res.ok) throw Error('The place search is not responding. Try again, or enter coordinates by hand.');
  const data = (await res.json()) as { results?: GeoResult[] };
  return (data.results ?? [])
    .filter((r) => r.timezone)
    .map((r) => ({
      name: [r.name, r.admin1 && r.admin1 !== r.name ? r.admin1 : null, r.country].filter(Boolean).join(', '),
      lat: Math.round(r.latitude * 1000) / 1000,
      lon: Math.round(r.longitude * 1000) / 1000,
      tz: r.timezone!,
    }));
}
