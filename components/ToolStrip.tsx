import { tools } from "@/data/site";

export default function ToolStrip() {
  const loop = [...tools, ...tools];
  return (
    <section className="tool-strip" aria-label="Tools I work with">
      <div className="container">
        <span className="eyebrow">Tools I build with</span>
        <div className="tool-strip-divider" />
      </div>
      <div className="marquee" aria-hidden="false">
        {loop.map((t, i) => (
          <span key={`${t}-${i}`} aria-hidden={i >= tools.length}>
            {t}
          </span>
        ))}
      </div>
    </section>
  );
}
