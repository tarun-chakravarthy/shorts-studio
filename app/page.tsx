import plan from "@/content/plan.json";
import { analyse } from "@/lib/analyse";
import { getInstagram } from "@/lib/instagram";
import { SNAPSHOT_DATE } from "@/lib/snapshot";
import { getYouTube } from "@/lib/youtube";

export const revalidate = 3600;

const n = (x: number) => x.toLocaleString("en-AU");

function Source({ name, source, error }: { name: string; source: string; error?: string }) {
  return (
    <span className={`src ${source}`} title={error || ""}>
      {name}: {source === "live" ? "live" : `snapshot ${SNAPSHOT_DATE}`}
      {error ? " (connection error)" : ""}
    </span>
  );
}

export default async function Page() {
  const [yt, ig] = await Promise.all([getYouTube(), getInstagram()]);
  const { kpis, mix, recent, findings, from } = analyse(yt, ig);
  const maxMix = Math.max(1, ...mix.map((m) => m.engagedPct));
  const maxFmt = Math.max(1, yt.formats.shorts, yt.formats.longform);
  const igMaxViews = Math.max(1, ...ig.reels.map((r) => r.views));

  return (
    <main className="wrap">
      <header className="top">
        <div>
          <p className="eyebrow">Shorts studio · Mr_Teee</p>
          <h1>Insights</h1>
        </div>
        <div className="sources">
          <Source name="YouTube" source={yt.source} error={yt.error} />
          <Source name="Instagram" source={ig.source} error={ig.error} />
        </div>
      </header>

      <section className="kpis">
        {kpis.map((k) => (
          <div className="kpi" key={k.label}>
            <div className="l">{k.label}</div>
            <div className="v">{k.value}</div>
            <div className="s">{k.sub}</div>
          </div>
        ))}
      </section>

      <section className="sec">
        <h2>Next up</h2>
        <p className="mut">Ranked by what your numbers say will work. Plan updated {plan.updated}.</p>
        {plan.ideas.map((x, i) => (
          <article className={`idea${i ? "" : " first"}`} key={x.title}>
            <div>
              <b>{x.title}</b> <span className={`chip${x.status !== "Idea" ? " done" : ""}`}>{x.status}</span>
              <p>{x.why}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="sec">
        <h2>What&apos;s working</h2>
        <p className="mut">Engaged views as a share of views, YouTube Shorts posted since {from}</p>
        <div className="bars">
          {mix.map((m) => (
            <div className={`bar${m.engagedPct < 20 ? " lo" : ""}`} key={m.type}>
              <div className="bl"><span>{m.type}</span><b>{m.engagedPct}%</b></div>
              <div className="bt"><i style={{ width: `${Math.round((m.engagedPct / maxMix) * 100)}%` }} /></div>
              <small>{m.count} Shorts · {n(m.views)} views · {n(m.likes)} likes · {n(m.shares)} {m.shares === 1 ? "share" : "shares"} · {n(m.subs)} new {m.subs === 1 ? "sub" : "subs"}</small>
            </div>
          ))}
        </div>
        <ol className="find">{findings.map((f) => <li key={f}>{f}</li>)}</ol>
      </section>

      <section className="sec">
        <h2>Your niche</h2>
        <p><b>{plan.niche.name}</b></p>
        <div className="cols">
          {plan.niche.pillars.map((p) => (
            <div className="pil" key={p.name}>
              <b>{p.name}</b><span className="chip">{p.share}</span><span className="mut">{p.why}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="sec">
        <h2>YouTube Shorts, latest run</h2>
        <div className="tw">
          <table className="tbl">
            <thead><tr><th>Video</th><th>Type</th><th className="n">Views</th><th className="n">Engaged</th><th className="n">Likes</th><th className="n">Shares</th><th className="n">Subs</th></tr></thead>
            <tbody>
              {recent.map((v) => (
                <tr key={v.id}>
                  <td><a href={`https://youtube.com/shorts/${v.id}`} target="_blank" rel="noreferrer">{v.title}</a><div className="date">{v.publishedAt}</div></td>
                  <td><span className={`tag ${v.type}`}>{v.type}</span></td>
                  <td className="n">{n(v.views)}</td>
                  <td className="n">{v.views ? Math.round((v.engaged / v.views) * 100) : 0}%</td>
                  <td className="n">{n(v.likes)}</td>
                  <td className="n">{n(v.shares)}</td>
                  <td className="n">{n(v.subs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bars">
          {[["Shorts", yt.formats.shorts], ["Long-form", yt.formats.longform]].map(([label, v]) => (
            <div className={`bar${(v as number) / maxFmt < 0.2 ? " lo" : ""}`} key={label}>
              <div className="bl"><span>{label}, 90 days</span><b>{n(v as number)} views</b></div>
              <div className="bt"><i style={{ width: `${Math.max(1, Math.round(((v as number) / maxFmt) * 100))}%` }} /></div>
            </div>
          ))}
        </div>
      </section>

      <section className="sec">
        <h2>Instagram Reels</h2>
        <div className="tw">
          <table className="tbl">
            <thead><tr><th>Reel</th><th className="n">Views</th><th className="n">Shares</th><th className="n">Avg watch</th>{ig.reels.some((r) => r.skip != null) && <th className="n">Skip rate</th>}</tr></thead>
            <tbody>
              {ig.reels.slice(0, 10).map((r) => (
                <tr key={r.id}>
                  <td>{r.title}<div className="spark"><i style={{ width: `${Math.max(1, Math.round((r.views / igMaxViews) * 100))}%` }} /></div></td>
                  <td className="n">{n(r.views)}</td>
                  <td className="n">{n(r.shares)}</td>
                  <td className="n">{r.watchSec == null ? "–" : `${r.watchSec} s`}</td>
                  {ig.reels.some((x) => x.skip != null) && <td className="n">{r.skip == null ? "–" : `${r.skip}%`}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="sec">
        <h2>Trends in your space</h2>
        <ul className="find">{plan.trends.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <footer className="foot">Data refreshes hourly from your own YouTube and Instagram accounts. No vidIQ credits used.</footer>
    </main>
  );
}
