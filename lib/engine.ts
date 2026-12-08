import * as A from 'astronomy-engine';
export type Birth={date:string;time:string;offset:number;lat:number;lon:number};
export const norm=(x:number)=>((x%360)+360)%360;
const rad=Math.PI/180;
export const signs=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
export const zodiac=(x:number)=>`${signs[Math.floor(norm(x)/30)]} ${(norm(x)%30).toFixed(2)}°`;
export function instant(b:Birth){const t=new Date(`${b.date}T${b.time}:00Z`);if(!Number.isFinite(+t)||!Number.isFinite(b.offset)||Math.abs(b.offset)>14)throw Error('Enter a valid birth date, time and UTC offset.');return new Date(+t-b.offset*3600000);}
const bodies=[A.Body.Sun,A.Body.Moon,A.Body.Mercury,A.Body.Venus,A.Body.Mars,A.Body.Jupiter,A.Body.Saturn,A.Body.Uranus,A.Body.Neptune,A.Body.Pluto];
export function positions(t:Date){return bodies.map(body=>({name:String(body),lon:norm(A.Ecliptic(A.GeoVector(body,t,true)).elon)}));}
export function angles(b:Birth,t=instant(b)){if(!Number.isFinite(b.lat)||!Number.isFinite(b.lon)||Math.abs(b.lat)>=66||Math.abs(b.lon)>180)throw Error('Prototype supports latitudes below 66° and longitudes within ±180°.');const theta=norm(A.SiderealTime(t)*15+b.lon)*rad;const eps=23.4393*rad;const asc=norm(Math.atan2(-Math.cos(theta),Math.sin(theta)*Math.cos(eps)+Math.tan(b.lat*rad)*Math.sin(eps))/rad+180);const mc=norm(Math.atan2(Math.sin(theta),Math.cos(theta)*Math.cos(eps))/rad);return {asc,mc};}
export function chart(b:Birth){const t=instant(b);return {positions:positions(t),...angles(b,t)};}
export const separation=(a:number,b:number)=>Math.abs(norm(a-b+180)-180);
export function aspects(a:ReturnType<typeof positions>,b=a){return a.flatMap((p,i)=>b.flatMap((q,j)=>{if(a===b&&j<=i)return [];const d=separation(p.lon,q.lon);const match=[[0,'Conjunction'],[60,'Sextile'],[90,'Square'],[120,'Trine'],[180,'Opposition']] .find(([angle])=>Math.abs(d-Number(angle))<=6);return match?[[p.name+' / '+q.name,String(match[1]),Math.abs(d-Number(match[0])).toFixed(2)+'° orb']]:[];}));}
export function solarReturn(b:Birth,year:number){if(!Number.isInteger(year)||year<1900||year>2100)throw Error('Choose a year from 1900 to 2100.');const target=positions(instant(b))[0].lon;const center=Date.UTC(year,Number(b.date.slice(5,7))-1,Number(b.date.slice(8,10)));const diff=(ms:number)=>norm(positions(new Date(ms))[0].lon-target+180)-180;let lo=center-4*86400000,hi=center+4*86400000;if(diff(lo)>0||diff(hi)<0)throw Error('Solar return not bracketed.');for(let i=0;i<36;i++){const mid=(lo+hi)/2;if(diff(mid)<0)lo=mid;else hi=mid;}return new Date((lo+hi)/2);}
export function lifePath(date:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(+new Date(date)))throw Error('Enter a birth date.');let n=[...date.replace(/-/g,'')].reduce((a,b)=>a+Number(b),0);while(n>9&&![11,22,33].includes(n))n=[...String(n)].reduce((a,b)=>a+Number(b),0);return n;}
export const midpoint=(a:number,b:number)=>norm(a+norm(b-a+180)/2-90);
export const harmonic=(a:number,n:number)=>norm(a*n);
export const wholeSignHouses=(asc:number)=>Array.from({length:12},(_,i)=>norm(Math.floor(asc/30)*30+i*30));
export const lot=(asc:number,a:number,b:number)=>norm(asc+a-b);
