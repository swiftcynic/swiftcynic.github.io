import type { ReactNode } from "react";

// The seven drawings used by RetailIQFlow.tsx. Each one is a 400 x 184 SVG that is told which phase
// it is in (0 what comes in, 1 what changes, 2 what comes out) and CSS moves the pieces between them.

type Tone = "plain" | "stone" | "ink" | "coral" | "old";

/** A piece of the drawing that slides or fades when the phase changes. */
function Piece({ x = 0, y = 0, show = true, delay = 0, children }: { x?: number; y?: number; show?: boolean; delay?: number; children: ReactNode }) {
  return (
    <g className="rq-piece" style={{ transform: `translate(${x}px, ${y}px)`, opacity: show ? 1 : 0, transitionDelay: `${delay}ms` }}>
      {children}
    </g>
  );
}

function Cell({ w, h = 28, tone = "plain", mono, children }: { w: number; h?: number; tone?: Tone; mono?: boolean; children?: ReactNode }) {
  return (
    <g className={`rq-cell ${tone}`}>
      <rect width={w} height={h} />
      <text className={mono ? "mono" : undefined} x={w / 2} y={h / 2 + 4.5} textAnchor="middle">
        {children}
      </text>
    </g>
  );
}

/** A label on the left and a figure on the right. */
function Fact({ w, h = 28, tone = "plain", label, value }: { w: number; h?: number; tone?: Tone; label: string; value: ReactNode }) {
  return (
    <g className={`rq-cell ${tone}`}>
      <rect width={w} height={h} />
      <text x={9} y={h / 2 + 4.5}>{label}</text>
      <text className="mono" x={w - 9} y={h / 2 + 4.5} textAnchor="end">{value}</text>
    </g>
  );
}

const Label = ({ x, y, anchor, children }: { x: number; y: number; anchor?: "middle" | "end"; children: ReactNode }) => (
  <text className="rq-label" x={x} y={y} textAnchor={anchor}>
    {children}
  </text>
);

/** One line of the daily list, with the product, the date and the units sold. */
function SalesRow({ w, h, tone, name, day }: { w: number; h: number; tone: Tone; name: string; day: number }) {
  const { date, units } = firstDays[day];
  return (
    <g className={`rq-cell ${tone}`}>
      <rect width={w} height={h} />
      <text x={9} y={h / 2 + 4.5}>{name}</text>
      <text x={w / 2} y={h / 2 + 4.5} textAnchor="middle">{date}</text>
      <text className="mono" x={w - 9} y={h / 2 + 4.5} textAnchor="end">{units}</text>
    </g>
  );
}

const firstDays = [
  { code: "d_1", date: "29 Jan", units: 3 },
  { code: "d_2", date: "30 Jan", units: 4 },
  { code: "d_3", date: "31 Jan", units: 4 },
  { code: "d_4", date: "1 Feb", units: 3 },
  { code: "d_5", date: "2 Feb", units: 5 },
];

function Reshape({ phase }: { phase: number }) {
  const rows = phase > 0;
  return (
    <>
      <Piece show={!rows}><Label x={11} y={42}>One long row for each product</Label></Piece>
      <Piece show={phase === 2}>
        <Label x={86} y={22}>Product</Label>
        <Label x={180} y={22}>Date</Label>
        <Label x={250} y={22}>Units</Label>
      </Piece>
      {firstDays.slice(0, 4).map((d, i) => {
        const y = 32 + i * 36;
        const delay = rows ? i * 160 : 0;
        return (
          <g key={d.code}>
            <Piece x={rows ? 85 : 11} y={rows ? y : 90} delay={delay}><Cell w={90} tone="stone">Product A</Cell></Piece>
            <Piece x={rows ? 179 : 109 + i * 70} y={rows ? y : 58} delay={delay}>
              <Cell w={66} />
              <Piece show={!rows} delay={rows ? 1300 : 0}><text className="rq-text mono" x={33} y={18.5} textAnchor="middle">{d.code}</text></Piece>
              <Piece show={rows} delay={rows ? 1500 : 0}><text className="rq-text" x={33} y={18.5} textAnchor="middle">{d.date}</text></Piece>
            </Piece>
            <Piece x={rows ? 249 : 109 + i * 70} y={rows ? y : 90} delay={delay}><Cell w={66} mono tone={phase === 2 ? "coral" : "plain"}>{d.units}</Cell></Piece>
          </g>
        );
      })}
    </>
  );
}

function Load({ phase }: { phase: number }) {
  const x = [8, 145, 282][phase];
  const row = (i: number) => 40 + i * 28;
  return (
    <>
      {["New batch", "Waiting area", "Snowflake"].map((name, i) => (
        <g key={name} className={`rq-bay ${i === phase ? "on" : ""}`}>
          <rect x={2 + i * 137} y={34} width={122} height={148} />
          <Label x={63 + i * 137} y={22} anchor="middle">{name}</Label>
        </g>
      ))}
      {[0, 1, 2].map((i) => (
        <Piece key={`old${i}`} x={282} y={row(i)} show={phase === 0} delay={phase === 1 ? 900 + i * 120 : 0}>
          <SalesRow w={110} h={24} tone="old" name="A" day={i} />
        </Piece>
      ))}
      {[0, 1].map((i) => (
        <Piece key={`b${i}`} x={282} y={row(3 + i)}><SalesRow w={110} h={24} tone="stone" name="B" day={i} /></Piece>
      ))}
      {[0, 1, 2].map((i) => (
        <Piece key={i} x={x} y={row(i)} delay={i * 120}><SalesRow w={110} h={24} tone="coral" name="A" day={i} /></Piece>
      ))}
    </>
  );
}

const checks = ["The table is not empty", "No names or dates are missing", "No sales are below zero", "No day is counted twice"];

function Quality({ phase }: { phase: number }) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <Piece key={i} x={8} y={14 + i * 32}>
          <SalesRow w={140} h={28} tone="stone" name="A" day={i} />
        </Piece>
      ))}
      {phase === 1 && <rect className="rq-scan" x={2} y={10} width={152} height={3} />}
      {checks.map((c, i) => (
        <g key={c} transform={`translate(178 ${14 + i * 32})`}>
          <rect className="rq-box" x={0.5} y={3.5} width={20} height={20} />
          <Piece show={phase > 0} delay={phase === 1 ? 500 + i * 650 : 0}>
            <rect className="rq-ok" y={3} width={21} height={21} />
            <path className="rq-tick" d="M5.5 14l3.5 3.5 7-8" />
          </Piece>
          <text className="rq-text" x={31} y={18.5}>{c}</text>
        </g>
      ))}
      <Piece x={178} y={phase === 2 ? 142 : 150} show={phase === 2}>
        <rect className="rq-ok" width={214} height={28} />
        <text className="rq-text on-ink" x={107} y={18.5} textAnchor="middle">Ready for the next step</text>
      </Piece>
    </>
  );
}

// Four weeks of daily sales that add up to 32, 33, 33 and 42 units.
const sales = [3, 4, 4, 3, 5, 7, 6, 3, 4, 4, 4, 5, 7, 6, 3, 4, 4, 4, 5, 7, 6, 4, 5, 5, 4, 6, 9, 9];
const clues = [
  { label: "1 day ago", value: 9 },
  { label: "7 days ago", value: 6 },
  { label: "7-day avg", value: 6 },
  { label: "28-day avg", value: 5 },
];

function Features({ phase }: { phase: number }) {
  return (
    <>
      <Piece show={phase === 0}><Label x={10} y={20}>Units sold each day</Label></Piece>
      {sales.map((v, i) => (
        <rect key={i} className={`rq-bar ${phase > 0 && i >= 21 ? "hot" : ""}`} style={{ transitionDelay: `${phase === 1 ? (27 - i) * 90 : 0}ms` }} x={10 + i * 11} y={112 - v * 8.5} width={8} height={v * 8.5} />
      ))}
      <line className="rq-axis" x1={8} x2={392} y1={112.5} y2={112.5} />
      <Piece show={phase > 0} delay={phase === 1 ? 1100 : 0}>
        <line className="rq-avg" x1={236} x2={320} y1={61} y2={61} />
        <text className="rq-text" x={230} y={24} textAnchor="end">Last 7 days average 6</text>
        <path className="rq-lead" d="M234 20h10v41" />
      </Piece>
      <Piece show={phase > 0} delay={phase === 1 ? 300 : 0}>
        <rect className="rq-future" x={326.5} y={30.5} width={65} height={81} />
        <Label x={359} y={67} anchor="middle">Future is</Label>
        <Label x={359} y={82} anchor="middle">not used</Label>
      </Piece>
      {clues.map((c, i) => (
        <g key={c.label} transform={`translate(${8 + i * 97.3} 126)`}>
          <rect className="rq-slot" x={0.5} y={0.5} width={91} height={51} />
          <Piece y={phase === 2 ? 0 : -14} show={phase === 2} delay={phase === 2 ? i * 180 : 0}>
            <g className="rq-cell ink">
              <rect width={92} height={52} />
              <text x={46} y={20} textAnchor="middle">{c.label}</text>
              <text className="mono big" x={46} y={42} textAnchor="middle">{c.value}</text>
            </g>
          </Piece>
        </g>
      ))}
    </>
  );
}

function Train({ phase }: { phase: number }) {
  return (
    <>
      {clues.map((c, i) => (
        <Piece key={c.label} x={8} y={10 + i * 33}><Fact w={122} tone="ink" label={c.label} value={c.value} /></Piece>
      ))}
      <Piece x={8} y={144}><Cell w={122} tone="stone">What sold next</Cell></Piece>
      {[0, 1, 2].map((i) => (
        <g key={i} className={`rq-tree ${phase > 0 ? "on" : ""}`} style={{ transitionDelay: `${phase === 1 ? i * 700 : 0}ms` }} transform={`translate(160 ${12 + i * 56})`}>
          <path d="M42 6 20 24M42 6l22 18M20 24 9 42M20 24l11 18M64 24 53 42M64 24l11 18" />
          {[[42, 6], [20, 24], [64, 24], [9, 42], [31, 42], [53, 42], [75, 42]].map(([cx, cy]) => (
            <rect key={`${cx}-${cy}`} x={cx - 4.5} y={cy - 4.5} width={9} height={9} />
          ))}
        </g>
      ))}
      <line className="rq-axis" x1={270} x2={392} y1={152.5} y2={152.5} />
      <rect className={`rq-guess p${phase}`} x={282} y={152 - 49 * 2.3} width={44} height={49 * 2.3} />
      <Piece show={phase === 2}>
        <text className="rq-text mono big" x={304} y={31} textAnchor="middle">49</text>
        <line className="rq-avg" x1={272} x2={392} y1={152 - 42 * 2.3} y2={152 - 42 * 2.3} />
        <text className="rq-text" x={334} y={74}>Simple</text>
        <text className="rq-text" x={334} y={90}>guess 42</text>
      </Piece>
      <Piece show={phase > 0}><Label x={331} y={172} anchor="middle">Units next week</Label></Piece>
    </>
  );
}

function Save({ phase }: { phase: number }) {
  const y = phase === 2 ? 40 : 76;
  const wide = phase > 0;
  const cols = [14, 108, 188, 286];
  const others = [["Product B", "18 units"], ["Product C", "7 units"], ["Product D", "31 units"]];
  return (
    <>
      <Piece show={phase === 2}>
        {["Product", "Forecast", "Dates", "Made by"].map((h, i) => <Label key={h} x={cols[i] + 1} y={26}>{h}</Label>)}
      </Piece>
      <Piece x={wide ? cols[0] : 115} y={y}><Cell w={90} tone="stone">Product A</Cell></Piece>
      <Piece x={wide ? cols[1] : 209} y={y}><Cell w={76} tone="coral">49 units</Cell></Piece>
      <Piece x={cols[2]} y={phase === 0 ? 20 : y} show={wide} delay={phase === 1 ? 700 : 0}><Cell w={94}>Next 7 days</Cell></Piece>
      <Piece x={cols[3]} y={phase === 0 ? 132 : y} show={wide} delay={phase === 1 ? 1500 : 0}><Cell w={100} mono tone="ink">8c41f0e2</Cell></Piece>
      <Piece show={phase === 1} delay={phase === 1 ? 1900 : 0}><Label x={336} y={124} anchor="middle">Model fingerprint</Label></Piece>
      {others.map(([name, units], i) => (
        <Piece key={name} y={phase === 2 ? 74 + i * 34 : 84 + i * 34} show={phase === 2} delay={phase === 2 ? 350 + i * 150 : 0}>
          <g transform={`translate(${cols[0]} 0)`}><Cell w={90} tone="stone">{name}</Cell></g>
          <g transform={`translate(${cols[1]} 0)`}><Cell w={76}>{units}</Cell></g>
          <g transform={`translate(${cols[2]} 0)`}><Cell w={94}>Next 7 days</Cell></g>
          <g transform={`translate(${cols[3]} 0)`}><Cell w={100} mono>8c41f0e2</Cell></g>
        </Piece>
      ))}
    </>
  );
}

const weeks = [32, 33, 33, 42];

function Dashboard({ phase }: { phase: number }) {
  const bar = (v: number) => v * 1.9;
  return (
    <>
      <rect className="rq-window" x={4.5} y={4.5} width={391} height={175} />
      <rect className="rq-window-top" x={4} y={4} width={392} height={18} />
      {[12, 22, 32].map((x) => <rect key={x} className="rq-window-dot" x={x} y={10} width={6} height={6} />)}

      <Piece x={phase === 0 ? 113 : 60} y={84} show={phase === 0}>
        <Cell w={90} tone="stone">Product A</Cell>
        <g transform="translate(94 0)"><Cell w={80} tone="coral">49 units</Cell></g>
      </Piece>

      <Piece show={phase > 0}>
        <line className="rq-axis" x1={18} x2={204} y1={152.5} y2={152.5} />
        <Label x={90} y={169} anchor="middle">Past weeks</Label>
        <Label x={186} y={169} anchor="middle">Next</Label>
      </Piece>
      {[...weeks, 49].map((v, i) => (
        <g key={i}>
          <rect className={`rq-grow ${i === 4 ? "hot" : ""}`} style={{ transform: `scaleY(${phase > 0 ? 1 : 0})`, transitionDelay: `${phase === 1 ? i * 220 : 0}ms` }} x={24 + i * 36} y={152 - bar(v)} width={28} height={bar(v)} />
          <Piece show={phase > 0} delay={phase === 1 ? 300 + i * 220 : 0}><text className="rq-text mono" x={38 + i * 36} y={146 - bar(v)} textAnchor="middle">{v}</text></Piece>
        </g>
      ))}

      {[["Next week", "49"], ["Safety stock", "+21"], ["On the shelf", "−20"]].map(([label, value], i) => (
        <Piece key={label} x={phase === 2 ? 226 : 240} y={36 + i * 32} show={phase === 2} delay={phase === 2 ? i * 350 : 0}>
          <Fact w={156} tone="stone" label={label} value={value} />
        </Piece>
      ))}
      <Piece x={226} y={phase === 2 ? 134 : 142} show={phase === 2} delay={phase === 2 ? 1200 : 0}>
        <Fact w={156} h={34} tone="ink" label="Units to order" value="50" />
      </Piece>
    </>
  );
}

export const scenes = [Reshape, Load, Quality, Features, Train, Save, Dashboard];
