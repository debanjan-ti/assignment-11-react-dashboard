import { useMemo, useState } from 'react';
import {
  AppBar,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  CssBaseline,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
  createTheme,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PeopleOutlineIcon from '@mui/icons-material/PeopleOutline';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import KpiCard from './components/KpiCard.jsx';
import AnalyticsCharts from './components/AnalyticsCharts.jsx';
import RecentOrdersTable from './components/RecentOrdersTable.jsx';
import {
  CATEGORIES,
  generateOrders,
  getDatePresetBounds,
  ORDER_STATUSES,
} from './data/orders.js';
import { formatINR } from './utils/formatters.js';

const ALL_ORDERS = generateOrders();
const THEME_KEY = 'commercepulse_theme';

function App() {
  const [mode, setMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [datePreset, setDatePreset] = useState('30d');
  const [fromDate, setFromDate] = useState(() => getDatePresetBounds('30d').from);
  const [toDate, setToDate] = useState(() => getDatePresetBounds('30d').to);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: {
            main: mode === 'dark' ? '#748ffc' : '#3b5bdb',
          },
          background: {
            default: mode === 'dark' ? '#0f141c' : '#f4f6fa',
            paper: mode === 'dark' ? '#171f2b' : '#ffffff',
          },
        },
        typography: {
          fontFamily:
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        },
        shape: { borderRadius: 8 },
      }),
    [mode]
  );

  const toggleMode = () => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handlePresetChange = (preset) => {
    setDatePreset(preset);
    if (preset === 'custom') return;
    const bounds = getDatePresetBounds(preset);
    setFromDate(bounds.from);
    setToDate(bounds.to);
  };

  const handleResetFilters = () => {
    const bounds = getDatePresetBounds('all');
    setDatePreset('all');
    setFromDate(bounds.from);
    setToDate(bounds.to);
    setCategoryFilter('All');
    setStatusFilter('All');
  };

  const isInvalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);

  const filteredOrders = useMemo(() => {
    if (isInvalidDateRange) return [];
    return ALL_ORDERS.filter((order) => {
      if (fromDate && order.date < fromDate) return false;
      if (toDate && order.date > toDate) return false;
      if (categoryFilter !== 'All' && order.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'All' && order.status !== statusFilter) {
        return false;
      }
      return true;
    }).sort((a, b) => b.date.localeCompare(a.date));
  }, [fromDate, toDate, categoryFilter, statusFilter, isInvalidDateRange]);

  const metrics = useMemo(() => {
    const nonCancelled = filteredOrders.filter((o) => o.status !== 'Cancelled');
    const revenue = nonCancelled.reduce((sum, o) => sum + o.amount, 0);
    const sales = nonCancelled.reduce((sum, o) => sum + o.quantity, 0);
    const totalOrders = filteredOrders.length;
    const completedOrders = filteredOrders.filter(
      (o) => o.status === 'Completed'
    ).length;
    const customers = new Set(nonCancelled.map((o) => o.customer)).size;
    const avgOrder =
      nonCancelled.length > 0 ? Math.round(revenue / nonCancelled.length) : 0;
    const completionPct =
      totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0;

    return { revenue, sales, totalOrders, customers, avgOrder, completionPct };
  }, [filteredOrders]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <AppBar
          position="sticky"
          color="inherit"
          elevation={0}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Toolbar sx={{ gap: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <DashboardRoundedIcon fontSize="small" />
            </Box>
            <Box sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.15 }}>
                CommercePulse
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Order Management Analytics Dashboard
              </Typography>
            </Box>
            <Tooltip title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}>
              <IconButton onClick={toggleMode} aria-label="Toggle color theme">
                {mode === 'light' ? (
                  <DarkModeOutlinedIcon />
                ) : (
                  <LightModeOutlinedIcon />
                )}
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        <Container maxWidth="xl" sx={{ py: 3, flex: 1 }}>
          <Stack spacing={2.5}>
            {/* Filters Card */}
            <Card
              elevation={0}
              sx={{ border: 1, borderColor: 'divider', borderRadius: 2.5 }}
            >
              <CardContent sx={{ p: 2 }}>
                <Grid container spacing={2} alignItems="flex-start">
                  <Grid size={{ xs: 12, sm: 4, lg: 2.2 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel id="preset-label">Date Range</InputLabel>
                      <Select
                        labelId="preset-label"
                        label="Date Range"
                        value={datePreset}
                        onChange={(e) => handlePresetChange(e.target.value)}
                      >
                        <MenuItem value="7d">Last 7 Days</MenuItem>
                        <MenuItem value="30d">Last 30 Days</MenuItem>
                        <MenuItem value="90d">Last 90 Days</MenuItem>
                        <MenuItem value="all">All Time</MenuItem>
                        <MenuItem value="custom">Custom Range</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4, lg: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      label="From"
                      value={fromDate}
                      error={isInvalidDateRange}
                      helperText={isInvalidDateRange ? 'Must be ≤ To date' : undefined}
                      slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: { max: toDate || undefined },
                      }}
                      onChange={(e) => {
                        setFromDate(e.target.value);
                        setDatePreset('custom');
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4, lg: 2 }}>
                    <TextField
                      fullWidth
                      size="small"
                      type="date"
                      label="To"
                      value={toDate}
                      error={isInvalidDateRange}
                      slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: { min: fromDate || undefined },
                      }}
                      onChange={(e) => {
                        setToDate(e.target.value);
                        setDatePreset('custom');
                      }}
                    />
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4, lg: 2.2 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel id="category-label">Category</InputLabel>
                      <Select
                        labelId="category-label"
                        label="Category"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                      >
                        <MenuItem value="All">All Categories</MenuItem>
                        {CATEGORIES.map((category) => (
                          <MenuItem key={category} value={category}>
                            {category}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4, lg: 2.1 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel id="status-label">Status</InputLabel>
                      <Select
                        labelId="status-label"
                        label="Status"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                      >
                        <MenuItem value="All">All Statuses</MenuItem>
                        {ORDER_STATUSES.map((status) => (
                          <MenuItem key={status} value={status}>
                            {status}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 4, lg: 1.5 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      size="small"
                      startIcon={<RestartAltIcon />}
                      onClick={handleResetFilters}
                      sx={{ height: 40 }}
                    >
                      Reset
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* KPI Widgets */}
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <KpiCard
                  title="Revenue"
                  value={formatINR(metrics.revenue)}
                  subtitle={`Avg. order ${formatINR(metrics.avgOrder)}`}
                  icon={<CurrencyRupeeIcon />}
                  color={mode === 'dark' ? '#748ffc' : '#3b5bdb'}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <KpiCard
                  title="Sales"
                  value={metrics.sales.toLocaleString('en-IN')}
                  subtitle="Units sold (active orders)"
                  icon={<ShoppingBagOutlinedIcon />}
                  color={mode === 'dark' ? '#2dd4bf' : '#0d9488'}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <KpiCard
                  title="Orders"
                  value={metrics.totalOrders.toLocaleString('en-IN')}
                  subtitle={`${metrics.completionPct}% completed`}
                  icon={<ReceiptLongOutlinedIcon />}
                  color={mode === 'dark' ? '#fbbf24' : '#d97706'}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
                <KpiCard
                  title="Customers"
                  value={metrics.customers.toLocaleString('en-IN')}
                  subtitle="Active unique buyers"
                  icon={<PeopleOutlineIcon />}
                  color={mode === 'dark' ? '#a78bfa' : '#7c3aed'}
                />
              </Grid>
            </Grid>

            {/* Charts */}
            <AnalyticsCharts orders={filteredOrders} />

            {/* Recent Orders Table */}
            <RecentOrdersTable orders={filteredOrders} />
          </Stack>
        </Container>

        <Box
          component="footer"
          sx={{
            py: 2,
            textAlign: 'center',
            borderTop: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            CommercePulse Analytics Dashboard &middot; Built with Material UI
            &amp; Recharts &middot; Amounts in INR (&#8377;)
          </Typography>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default App;
