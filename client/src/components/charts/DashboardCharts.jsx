import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency, formatNumber } from '../../lib/format';
import { ORDER_STATUS } from '../../lib/constants';

const AXIS_TICK = { fontSize: 10, fill: '#776F62', fontFamily: 'Plus Jakarta Sans' };

const STATUS_COLORS = {
  pending: '#D9A23B',
  confirmed: '#4C87C7',
  packed: '#7A73C9',
  shipped: '#9B6AC9',
  delivered: '#3D9074',
  cancelled: '#D16B6B',
};

function TooltipShell({ label, rows }) {
  return (
    <div className="rounded-xl border border-line bg-white px-3.5 py-2.5 shadow-lift">
      {label && <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">{label}</p>}
      {rows.map((row) => (
        <p key={row.name} className="flex items-center gap-3 text-xs text-ink-soft">
          <span className="text-muted">{row.name}</span>
          <span className="ml-auto font-semibold text-ink tabular">{row.value}</span>
        </p>
      ))}
    </div>
  );
}

const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <TooltipShell
      label={label}
      rows={[
        { name: 'Revenue', value: formatCurrency(payload[0]?.value) },
        ...(payload[0]?.payload?.orders !== undefined
          ? [{ name: 'Orders', value: formatNumber(payload[0].payload.orders) }]
          : []),
      ]}
    />
  );
};

const OrdersTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const entry = payload[0]?.payload;
  return (
    <TooltipShell
      label={entry?.label}
      rows={[
        { name: 'Orders', value: formatNumber(entry?.value) },
        { name: 'Status', value: entry?.status },
      ]}
    />
  );
};

const CategoryTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <TooltipShell
      label={payload[0]?.payload?.name}
      rows={[{ name: 'Revenue', value: formatCurrency(payload[0]?.value) }]}
    />
  );
};

export function RevenueChart({ data = [], height = 280, showOrders = true }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2B745C" stopOpacity={0.22} />
            <stop offset="100%" stopColor="#2B745C" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#E5DFD3" strokeDasharray="3 6" vertical={false} />
        <XAxis
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={AXIS_TICK}
          minTickGap={28}
          dy={6}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={AXIS_TICK}
          tickFormatter={(value) =>
            value >= 1000 ? `₹${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k` : `₹${value}`
          }
          width={58}
        />
        <Tooltip
          content={<RevenueTooltip />}
          cursor={{ stroke: '#2B745C', strokeWidth: 1, strokeDasharray: '4 4' }}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          stroke="#245D4B"
          strokeWidth={2}
          fill="url(#revenueFill)"
          activeDot={{ r: 4, fill: '#245D4B', stroke: '#fff', strokeWidth: 2 }}
          isAnimationActive={false}
        />
        {showOrders ? null : null}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function OrdersStatusChart({ data, height = 260 }) {
  const chartData = Object.keys(data || {}).map((status) => ({
    status,
    label: ORDER_STATUS[status]?.label || status,
    value: data[status] || 0,
    fill: STATUS_COLORS[status] || '#776F62',
  }));

  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 16, left: 4, bottom: 0 }}>
        <CartesianGrid stroke="#EFEAE0" horizontal={false} />
        <XAxis type="number" axisLine={false} tickLine={false} tick={AXIS_TICK} allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="label"
          axisLine={false}
          tickLine={false}
          tick={{ ...AXIS_TICK, fontSize: 11 }}
          width={72}
        />
        <Tooltip content={<OrdersTooltip />} cursor={{ fill: '#F7F4ED' }} />
        <Bar dataKey="value" radius={[0, 5, 5, 0]} barSize={14} isAnimationActive={false}>
          {chartData.map((entry) => (
            <Cell key={entry.status} fill={entry.fill} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export function CategoryBarChart({ data = [], height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data.slice(0, 6)} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid stroke="#E5DFD3" strokeDasharray="3 6" vertical={false} />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ ...AXIS_TICK, fontSize: 9 }}
          interval={0}
          angle={-16}
          textAnchor="end"
          height={44}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={AXIS_TICK}
          tickFormatter={(value) => (value >= 1000 ? `₹${Math.round(value / 1000)}k` : `₹${value}`)}
          width={54}
        />
        <Tooltip content={<CategoryTooltip />} cursor={{ fill: '#F7F4ED' }} />
        <Bar dataKey="value" fill="#2B745C" radius={[5, 5, 0, 0]} maxBarSize={42} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}
