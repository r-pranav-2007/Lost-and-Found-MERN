import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CATEGORIES, CHART_COLORS } from '../../utils/constants';

const AXIS_TICK = { fill: '#94A3B8', fontSize: 12, fontWeight: 600 };
const GRID_STROKE = '#F1EEFE';

// Rounded white tooltip shared by every chart
function ChartTooltip({ active, payload, label, rows }) {
  if (!active || !payload?.length) return null;
  const datum = payload[0].payload;
  return (
    <div className="min-w-[150px] rounded-xl border border-primary-100 bg-white px-4 py-3 shadow-card-hover">
      {label !== undefined && <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>}
      {rows(datum).map((row) => (
        <div key={row.name} className="flex items-center justify-between gap-4 text-sm">
          <span className="flex items-center gap-2 font-semibold text-slate-600">
            {row.color && <span className="h-2.5 w-2.5 rounded-full" style={{ background: row.color }} />}
            {row.name}
          </span>
          <span className="font-extrabold text-primary-950">{row.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Reports per month (last 6 months) — single series area with violet→fuchsia fill. */
export function MonthlyReportsChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#A855F7" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#D946EF" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="areaStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="100%" stopColor="#D946EF" />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GRID_STROKE} />
        <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} dy={8} />
        <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ stroke: '#C4B5FD', strokeWidth: 1, strokeDasharray: '4 4' }}
          content={
            <ChartTooltip
              rows={(d) => [
                { name: 'Total', value: d.total, color: '#7C3AED' },
                { name: 'Lost', value: d.lost },
                { name: 'Found', value: d.found },
              ]}
            />
          }
        />
        <Area
          type="monotone"
          dataKey="total"
          name="Reports"
          stroke="url(#areaStroke)"
          strokeWidth={2.5}
          fill="url(#areaFill)"
          dot={{ r: 4, fill: '#fff', stroke: '#7C3AED', strokeWidth: 2 }}
          activeDot={{ r: 6, fill: '#7C3AED', stroke: '#fff', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Reports by category — donut with white slice gaps and a labelled legend (name + count + %). */
export function CategoryDonut({ data }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  // Colour follows the category (fixed index), never its rank
  const colorOf = (category) => CHART_COLORS[CATEGORIES.indexOf(category)] || CHART_COLORS[0];
  const slices = data.filter((d) => d.count > 0);

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
      <div className="relative h-56 w-56 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              content={
                <ChartTooltip
                  rows={(d) => [
                    {
                      name: d.category,
                      value: `${d.count} (${total ? Math.round((d.count / total) * 100) : 0}%)`,
                      color: colorOf(d.category),
                    },
                  ]}
                />
              }
            />
            <Pie
              data={slices}
              dataKey="count"
              nameKey="category"
              innerRadius="62%"
              outerRadius="100%"
              paddingAngle={slices.length > 1 ? 2 : 0}
              cornerRadius={4}
              stroke="#FFFFFF"
              strokeWidth={2}
            >
              {slices.map((d) => (
                <Cell key={d.category} fill={colorOf(d.category)} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-primary-950">{total}</span>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Reports</span>
        </div>
      </div>

      <ul className="grid w-full grid-cols-2 gap-x-4 gap-y-2.5">
        {data.map((d) => (
          <li key={d.category} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex min-w-0 items-center gap-2 font-semibold text-slate-600">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: colorOf(d.category) }} />
              <span className="truncate">{d.category}</span>
            </span>
            <span className="font-extrabold text-primary-950">{d.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lost vs Found vs Recovered — three labelled bars (identity is on the axis, not colour alone). */
export function OutcomeBarChart({ lost, found, recovered }) {
  const data = [
    { name: 'Lost', value: lost, color: '#F43F5E' },
    { name: 'Found', value: found, color: '#10B981' },
    { name: 'Recovered', value: recovered, color: '#7C3AED' },
  ];

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 24, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID_STROKE} />
        <XAxis dataKey="name" tick={{ ...AXIS_TICK, fill: '#475569' }} axisLine={false} tickLine={false} dy={8} />
        <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: 'rgba(237,233,254,0.5)', radius: 8 }}
          content={<ChartTooltip rows={(d) => [{ name: d.name, value: d.value, color: d.color }]} />}
        />
        <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={56}>
          {data.map((d) => (
            <Cell key={d.name} fill={d.color} />
          ))}
          <LabelList dataKey="value" position="top" style={{ fill: '#2E1065', fontSize: 13, fontWeight: 800 }} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
