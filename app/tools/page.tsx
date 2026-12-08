import Directory from '../../components/Directory';
import { tools } from '../../data/tools';
import { IMPLEMENTATIONS } from '../../lib/tools';

export const metadata = { title: 'All tools' };

export default function Page() {
  const live = tools.filter((t) => IMPLEMENTATIONS[t.slug]).map((t) => t.slug);
  return (
    <>
      <section className="intro">
        <p className="eyebrow">✦ The toolkit</p>
        <h1>{live.length} free tools. No signup.</h1>
        <p className="lead">Birth charts, timing, compatibility, numerology and the deep end of traditional astrology — each one explained in plain English, and all of it calculated on your own device.</p>
      </section>
      <Directory live={live} />
    </>
  );
}
