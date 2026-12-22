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

function AnalyticsCharts({ orders }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const gridColor = isDark ? '#2a3444' : '#e5eaf0';
  const tickColor = theme.palette.text.secondary;

  // Revenue / Sales Trend grouped by date
  const dailyMap = {};
  for (const order of orders) {
    if (!dailyMap[order.date]) {
      dailyMap[order.date] = { date: order.date, revenue: 0, sales: 0 };
    }
    if (order.status !== 'Cancelled') {
      dailyMap[order.date].revenue += order.amount;
      dailyMap[order.date].sales += order.quantity;
    }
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
                  No orders match the current filters.
                </Typography>
              </Box>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData} margin={{ top: 8, right: 16, left: 4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: tickColor, fontSize: 12 }}
                    minTickGap={16}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: tickColor, fontSize: 11 }}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    allowDecimals={false}
                    tick={{ fill: tickColor, fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme.palette.background.paper,
                      borderColor: theme.palette.divider,
                      borderRadius: 8,
                    }}
                    formatter={(value, name) =>
                      name === 'Revenue' ? formatINR(value) : `${value} units`
                    }
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue"
                    stroke="#3b5bdb"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="sales"
                    name="Sales"
                    stroke="#0d9488"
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
                    cy="48%"
                    innerRadius={58}
                    outerRadius={94}
                    paddingAngle={3}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme.palette.background.paper,
                      borderColor: theme.palette.divider,
                      borderRadius: 8,
                    }}
                    formatter={(val, name) => [`${val} orders`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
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
