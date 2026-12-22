import { Card, CardContent, Typography, Box, useTheme } from '@mui/material';
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Grid from '@mui/material/Grid2';
import { ORDER_STATUSES, STATUS_COLORS } from '../data/orders.js';
import { formatAxisDate, formatINR } from '../utils/formatters.js';

function formatCompactInr(v) {
  if (v >= 1000) {
    const k = v / 1000;
    return `₹${Number(k.toFixed(k % 1 === 0 ? 0 : 1))}k`;
  }
  return `₹${v}`;
}

function AnalyticsCharts({ orders }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const gridColor = isDark ? '#2a3444' : '#e5eaf0';
  const tickColor = theme.palette.text.secondary;
  const revenueColor = isDark ? '#748ffc' : '#3b5bdb';
  const salesColor = isDark ? '#2dd4bf' : '#0d9488';

  // Revenue / Sales Trend grouped by date — skip Cancelled orders before creating buckets
  const dailyMap = {};
  for (const order of orders) {
    if (order.status === 'Cancelled') continue;
    if (!dailyMap[order.date]) {
      dailyMap[order.date] = { date: order.date, revenue: 0, sales: 0 };
    }
    dailyMap[order.date].revenue += order.amount;
    dailyMap[order.date].sales += order.quantity;
  }
  const trendData = Object.values(dailyMap)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((entry) => ({
      ...entry,
      label: formatAxisDate(entry.date),
    }));

  // Order Status Pie Chart
  const statusData = ORDER_STATUSES.map((status) => ({
    name: status,
    value: orders.filter((order) => order.status === status).length,
    color: STATUS_COLORS[status],
  })).filter((entry) => entry.value > 0);

  const tooltipStyle = {
    backgroundColor: theme.palette.background.paper,
    borderColor: theme.palette.divider,
    borderRadius: 8,
    color: theme.palette.text.primary,
  };

  return (
    <Grid container spacing={2.5}>
      <Grid size={{ xs: 12, lg: 8 }}>
        <Card
          elevation={0}
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 2.5,
            height: '100%',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Revenue &amp; Sales Trend
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Excludes cancelled orders &middot; dual-axis view (INR vs units sold)
            </Typography>

            {trendData.length === 0 ? (
              <Box sx={{ py: 10, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  {orders.length > 0
                    ? 'Only cancelled orders match the current filters.'
                    : 'No orders match the current filters.'}
                </Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: tickColor, fontSize: 12 }}
                    minTickGap={16}
                  />
                  <YAxis
                    yAxisId="left"
                    width={48}
                    tick={{ fill: tickColor, fontSize: 11 }}
                    tickFormatter={formatCompactInr}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    width={30}
                    allowDecimals={false}
                    tick={{ fill: tickColor, fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: theme.palette.text.primary, fontWeight: 600 }}
                    itemStyle={{ color: theme.palette.text.primary }}
                    formatter={(value, name) =>
                      name === 'Revenue' ? formatINR(value) : `${value} units`
                    }
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 12 }}
                    formatter={(value) => (
                      <span style={{ color: theme.palette.text.secondary }}>
                        {value}
                      </span>
                    )}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke={revenueColor}
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="sales"
                    name="Sales"
                    stroke={salesColor}
                    strokeWidth={2.2}
                    strokeDasharray="4 4"
                    dot={{ r: 2.5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 4 }}>
        <Card
          elevation={0}
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 2.5,
            height: '100%',
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Order Status
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Distribution across {orders.length} filtered orders
            </Typography>

            {statusData.length === 0 ? (
              <Box sx={{ py: 10, textAlign: 'center' }}>
                <Typography color="text.secondary">
                  No status data to display.
                </Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="44%"
                    innerRadius={52}
                    outerRadius={84}
                    paddingAngle={statusData.length > 1 ? 3 : 0}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelStyle={{ color: theme.palette.text.primary }}
                    itemStyle={{ color: theme.palette.text.primary }}
                    formatter={(val, name) => [
                      val === 1 ? '1 order' : `${val} orders`,
                      name,
                    ]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: 12 }}
                    formatter={(value) => (
                      <span style={{ color: theme.palette.text.secondary }}>
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default AnalyticsCharts;
