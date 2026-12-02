/** Mars's temperatures against Earth's: with no air, today, and the Earth-like target. */
import { hbar } from "@phosphoros/figures/charts-kit";
import { Frame, linear, show, ticks, W } from "@phosphoros/figures/kit";
import type { FigureDef } from "@phosphoros/figures/types";

interface Bar {
  id: string;
  label: string;
  value: number;
  text: string;
  earth?: boolean;
}

interface Props {
  bars: Bar[];
  needed: string;
}

const M = { l: 250, r: 70, t: 24, b: 52 };
const ROW = 40;
const BAR = 22;

function Temperatures({ bars, needed }: Props) {
  const H = M.t + bars.length * ROW + M.b;
  const top = Math.max(...bars.map((b) => b.value));
  const x = linear([0, top * 1.05], [M.l, W - M.r]);
  const bottom = H - M.b;
  return (
    <Frame
      id="temperatures"
      title="Mars's temperatures against Earth's"
      desc={`${bars.map((b) => `${b.label}: ${b.text}`).join(". ")}. An Earth-like Mars needs ${needed} more.`}
      height={H}
    >
      {ticks(0, top * 1.05, 6).map((t) => (
        <g key={t}>
          <line className="f-grid" x1={x(t)} x2={x(t)} y1={M.t} y2={bottom} />
          <text className="f-tick" x={x(t)} y={bottom + 18} textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      <line className="f-axis" x1={M.l} x2={M.l} y1={M.t} y2={bottom} />
      <text className="f-note" x={M.l} y={bottom + 40}>
        Temperature in kelvin
      </text>
      {bars.map((b, i) => {
        const mid = M.t + i * ROW + ROW / 2;
        return (
          <g key={b.id}>
            <text className="f-label" x={M.l - 12} y={mid} dy="0.32em" textAnchor="end">
              {b.label}
            </text>
            <path
              className={b.earth ? "f-accent" : "f-s1"}
              d={hbar(M.l, x(b.value), mid - BAR / 2, BAR)}
            />
            <text className="f-num" x={x(b.value) + 8} y={mid} dy="0.32em">
              {b.text}
            </text>
          </g>
        );
      })}
    </Frame>
  );
}

export const temperatures: FigureDef<Props> = {
  id: "temperatures",
  title: "Mars's temperatures against Earth's",
  file: "figures/src/temperatures.tsx",
  build: ({ r }) => {
    const bar = (id: string, label: string, earth = false): Bar => ({
      id,
      label,
      value: r.get(id).value,
      text: show(r, id),
      earth,
    });
    return {
      bars: [
        bar("mars-blackbody-temp", "Mars with no air"),
        bar("mars-surface-temp", "Mars today, mean surface"),
        bar("earth-surface-temp", "Earth, mean surface", true),
      ],
      needed: show(r, "mars-warming-needed"),
    };
  },
  caption: (p) =>
    `Mars's air keeps it barely warmer than bare rock would be. An Earth-like Mars needs ${p.needed} more.`,
  describe: (p) => ({
    summary: `Temperatures in kelvin. An Earth-like Mars needs ${p.needed} more than it has today.`,
    head: ["Case", "Temperature"],
    rows: p.bars.map((b) => [b.label, b.text]),
  }),
  numbers: (p) => [...p.bars.map((b) => b.id), "mars-warming-needed"],
  Component: Temperatures,
};
