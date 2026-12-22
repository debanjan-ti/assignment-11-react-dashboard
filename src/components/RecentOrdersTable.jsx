import { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import { STATUS_COLORS, STATUS_TEXT_COLORS } from '../data/orders.js';
import { formatDisplayDate, formatINR } from '../utils/formatters.js';

function RecentOrdersTable({ orders }) {
  const theme = useTheme();
  const mode = theme.palette.mode === 'dark' ? 'dark' : 'light';
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(8);

  useEffect(() => {
    setPage(0);
  }, [orders]);

  const maxPage = Math.max(0, Math.ceil(orders.length / rowsPerPage) - 1);
  const safePage = Math.min(page, maxPage);
  const visibleOrders = orders.slice(
    safePage * rowsPerPage,
    safePage * rowsPerPage + rowsPerPage
  );

  return (
    <Card
      elevation={0}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 2.5,
      }}
    >
      <CardContent sx={{ p: 2.5, pb: 1 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 1,
            mb: 1.5,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Recent Orders
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Showing {orders.length} matching order records
            </Typography>
          </Box>
        </Box>

        <TableContainer>
          <Table size="small" aria-label="Recent orders table">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Order ID</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Product</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Category</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Qty</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Amount</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {visibleOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 5 }}>
                    <Typography color="text.secondary">
                      No orders found for the selected filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                visibleOrders.map((order) => {
                  const baseColor = STATUS_COLORS[order.status] || '#64748b';
                  const textColor =
                    STATUS_TEXT_COLORS[mode]?.[order.status] || baseColor;
                  return (
                    <TableRow key={order.id} hover>
                      <TableCell
                        sx={{
                          fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {order.id}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {formatDisplayDate(order.date)}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        {order.customer}
                      </TableCell>
                      <TableCell sx={{ minWidth: 160, whiteSpace: 'nowrap' }}>
                        {order.product}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Chip
                          label={order.category}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.72rem' }}
                        />
                      </TableCell>
                      <TableCell align="right">{order.quantity}</TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          fontWeight: 600,
                          fontVariantNumeric: 'tabular-nums',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatINR(order.amount)}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Chip
                          label={order.status}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.74rem',
                            bgcolor: `${baseColor}1f`,
                            color: textColor,
                            border: `1px solid ${baseColor}66`,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={orders.length}
          page={safePage}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[8, 16, 30]}
          onPageChange={(_, nextPage) => setPage(nextPage)}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(parseInt(event.target.value, 10));
            setPage(0);
          }}
          sx={{
            '.MuiTablePagination-toolbar': {
              flexWrap: 'wrap',
              justifyContent: 'flex-end',
              px: 0,
              gap: 0.5,
            },
            '.MuiTablePagination-spacer': {
              display: { xs: 'none', sm: 'block' },
            },
          }}
        />
      </CardContent>
    </Card>
  );
}

export default RecentOrdersTable;
