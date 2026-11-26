import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

export default function AdminTable({
  columns,
  query,
  emptyMessage,
  label,
  renderActions,
}) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const pageSize = 15;

  if (query.isLoading || (query.isFetching && !query.currentData)) {
    return <CircularProgress size={26} aria-label="Загрузка данных" />;
  }
  if (query.isError) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={query.refetch}>
            Повторить
          </Button>
        }
      >
        Не удалось загрузить данные.
      </Alert>
    );
  }

  const searchTerm = search.trim().toLowerCase();
  const rows = (query.currentData ?? []).map((record) => ({
    record,
    cells: columns.map(({ value }) => value(record)),
  }));
  const filtered = rows.filter(({ cells }) =>
    cells.some((cell) =>
      String(cell ?? '')
        .toLowerCase()
        .includes(searchTerm),
    ),
  );
  const lastPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1);
  const visiblePage = Math.min(page, lastPage);

  return (
    <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        flexWrap="wrap"
        gap={1}
        sx={{ p: 2 }}
      >
        <Typography color="text.secondary" variant="body2">
          Записей: {filtered.length}
        </Typography>
        <TextField
          size="small"
          label="Поиск в разделе"
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(0);
          }}
        />
      </Stack>
      <TableContainer>
        <Table aria-label={label} sx={{ minWidth: 480 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'action.hover' }}>
              {columns.map(({ title }) => (
                <TableCell key={title} sx={{ fontWeight: 700 }}>
                  {title}
                </TableCell>
              ))}
              {renderActions && (
                <TableCell align="right" sx={{ fontWeight: 700 }}>
                  Действия
                </TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered
              .slice(visiblePage * pageSize, (visiblePage + 1) * pageSize)
              .map(({ record, cells }) => (
                <TableRow hover key={record.id}>
                  {cells.map((value, index) => (
                    <TableCell
                      key={columns[index].title}
                      sx={index === 0 ? { fontWeight: 600 } : undefined}
                    >
                      {value === null || value === undefined || value === ''
                        ? '—'
                        : value}
                    </TableCell>
                  ))}
                  {renderActions && (
                    <TableCell align="right">{renderActions(record)}</TableCell>
                  )}
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
      {filtered.length === 0 && (
        <Box sx={{ p: 3 }}>
          <Typography color="text.secondary">
            {searchTerm && rows.length
              ? 'По запросу ничего не найдено.'
              : emptyMessage}
          </Typography>
        </Box>
      )}
      {filtered.length > pageSize && (
        <TablePagination
          component="div"
          count={filtered.length}
          page={visiblePage}
          rowsPerPage={pageSize}
          rowsPerPageOptions={[pageSize]}
          onPageChange={(_, next) => setPage(next)}
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} из ${count}`
          }
          getItemAriaLabel={(type) =>
            type === 'next' ? 'Следующая страница' : 'Предыдущая страница'
          }
        />
      )}
    </Paper>
  );
}
