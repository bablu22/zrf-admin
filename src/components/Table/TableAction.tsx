import {
  ActionButton,
  GradientCard,
  StyledTableHead,
  StyledTableRow,
} from "@/styles/tableStyle";
import { Column, RowAction } from "@/types/table";
import {
  ArrowDownward,
  ArrowUpward,
  Error,
  Inbox,
  MoreVert,
  Refresh,
  UnfoldMore,
} from "@mui/icons-material";
import {
  Backdrop,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Divider,
  Fade,
  FormControl,
  InputLabel,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import React from "react";

export const LoadingOverlay: React.FC<{
  loading: boolean;
  theme: any;
  height?: number | string;
}> = ({ loading, theme, height }) => (
  <Fade in={loading}>
    <Box
      sx={{
        position: "relative",
        height: height || 400,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Backdrop
        sx={{
          color: "#fff",
          zIndex: (theme) => theme.zIndex.drawer + 1,
          backgroundColor: alpha(theme.palette.background.paper, 0.8),
          backdropFilter: "blur(5px)",
        }}
        open={loading}
      >
        <Box sx={{ textAlign: "center" }}>
          <CircularProgress
            size={60}
            thickness={4}
            sx={{
              color: theme.palette.primary.main,
              mb: 2,
            }}
          />
          <Typography variant="h6" color="text.primary">
            Loading data...
          </Typography>
        </Box>
      </Backdrop>
    </Box>
  </Fade>
);

export const ErrorState: React.FC<{
  error: string;
  onRefresh?: () => void;
  theme: any;
  height?: number | string;
  borderRadius?: number;
  cardSx?: any;
  elevation?: number;
}> = ({ error, onRefresh, theme, height, borderRadius, cardSx, elevation }) => (
  <GradientCard
    sx={{
      height,
      overflow: "hidden",
      borderRadius,
      ...cardSx,
    }}
    elevation={elevation}
  >
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        height: height || 400,
        p: 3,
        textAlign: "center",
      }}
    >
      <Box
        sx={{
          width: 80,
          height: 80,
          borderRadius: "50%",
          backgroundColor: alpha(theme.palette.error.main, 0.1),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 2,
        }}
      >
        <Error color="error" sx={{ fontSize: 40 }} />
      </Box>
      <Typography variant="h6" color="error" gutterBottom>
        Error loading data
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        align="center"
        sx={{ mb: 3 }}
      >
        {error}
      </Typography>
      <Button
        variant="contained"
        startIcon={<Refresh />}
        onClick={onRefresh}
        sx={{
          borderRadius: "10px",
          px: 3,
          py: 1,
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        }}
      >
        Try Again
      </Button>
    </Box>
  </GradientCard>
);

export const EmptyState: React.FC<{
  message: string;
  searchTerm: string;
  filters: Record<string, string>;
  onClearFilters: () => void;
  theme: any;
  colSpan: number;
}> = ({ message, searchTerm, filters, onClearFilters, theme, colSpan }) => (
  <TableRow>
    <TableCell colSpan={colSpan} align="center" sx={{ py: 8, borderBottom: 0 }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1.5,
          position: "sticky",
          left: 0,
          maxWidth: "calc(100vw - 48px)",
          mx: "auto",
        }}
      >
        <Box
          sx={{
            width: 64,
            height: 64,
            borderRadius: "16px",
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Inbox color="primary" sx={{ fontSize: 32 }} />
        </Box>
        <Typography variant="body1" fontWeight={600} color="text.primary">
          {message}
        </Typography>
        {(searchTerm || Object.keys(filters).length > 0) && (
          <Button
            variant="outlined"
            onClick={onClearFilters}
            sx={{ borderRadius: "8px", mt: 1 }}
          >
            Clear all filters
          </Button>
        )}
      </Box>
    </TableCell>
  </TableRow>
);

export const TableHeader: React.FC<{
  columns: Column[];
  columnVisibility: Record<string, boolean>;
  sortColumn: string;
  sortDirection: "asc" | "desc";
  selectable: boolean;
  showRowNumbers: boolean;
  rowNumberHeader: string;
  rowActions: RowAction[];
  actionMenuLabel: string;
  actionColumnWidth: number;
  handleSort: (columnId: string) => void;
  handleSelectAll: (event: React.ChangeEvent<HTMLInputElement>) => void;
  selectedRows: string[];
  paginatedData: any[];
  idField: string;
  theme: any;
}> = ({
  columns,
  columnVisibility,
  sortColumn,
  sortDirection,
  selectable,
  showRowNumbers,
  rowNumberHeader,
  rowActions,
  actionMenuLabel,
  actionColumnWidth,
  handleSort,
  handleSelectAll,
  selectedRows,
  paginatedData,
  idField,
  theme,
}) => {
  const pageSelectedCount = paginatedData.filter((row) =>
    selectedRows.includes(row[idField]),
  ).length;
  return (
  <StyledTableHead>
    <TableRow>
      {selectable && (
        <TableCell padding="checkbox" sx={{ width: 52 }}>
          <Checkbox
            size="small"
            indeterminate={
              pageSelectedCount > 0 && pageSelectedCount < paginatedData.length
            }
            checked={
              paginatedData.length > 0 &&
              pageSelectedCount === paginatedData.length
            }
            onChange={handleSelectAll}
            inputProps={{ "aria-label": "Select all rows on this page" }}
          />
        </TableCell>
      )}

      {showRowNumbers && (
        <TableCell align="center" sx={{ width: 56 }}>
          {rowNumberHeader}
        </TableCell>
      )}

      {columns.map((column) => {
        if (columnVisibility[column.id] === false) return null;
        const isSorted = sortColumn === column.id;
        return (
          <TableCell
            key={column.id}
            align={column.align || "left"}
            style={{ minWidth: column.minWidth }}
            sortDirection={isSorted ? sortDirection : false}
            sx={{
              cursor: column.sortable ? "pointer" : "default",
              userSelect: "none",
              color: isSorted ? "text.primary" : undefined,
              "&:hover": column.sortable
                ? {
                    color: "text.primary",
                    "& .sort-hint": { opacity: 1 },
                  }
                : {},
            }}
            onClick={() => column.sortable && handleSort(column.id)}
          >
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                justifyContent:
                  column.align === "right"
                    ? "flex-end"
                    : column.align === "center"
                      ? "center"
                      : "flex-start",
              }}
            >
              {column.label}
              {column.sortable &&
                (isSorted ? (
                  sortDirection === "asc" ? (
                    <ArrowUpward sx={{ fontSize: 14, color: "primary.main" }} />
                  ) : (
                    <ArrowDownward sx={{ fontSize: 14, color: "primary.main" }} />
                  )
                ) : (
                  <UnfoldMore
                    className="sort-hint"
                    sx={{ fontSize: 14, opacity: 0.45, transition: "opacity 0.15s" }}
                  />
                ))}
            </Box>
          </TableCell>
        );
      })}

      {rowActions.length > 0 && (
        <TableCell
          align="center"
          sx={{
            width: actionColumnWidth,
            minWidth: actionColumnWidth,
            position: "sticky",
            right: 0,
            zIndex: 3,
            boxShadow: `inset 1px 0 0 ${theme.palette.divider}`,
          }}
        >
          {actionMenuLabel}
        </TableCell>
      )}
    </TableRow>
  </StyledTableHead>
  );
};

// TableRowActions Component
export const TableRowActions: React.FC<{
  row: any;
  rowActions: RowAction[];
  directActions: RowAction[];
  menuActions: RowAction[];
  actionMenuAnchor: HTMLElement | null;
  currentRow: any;
  handleRowAction: (action: RowAction, row: any) => void;
  handleActionMenuClick: (
    event: React.MouseEvent<HTMLElement>,
    row: any,
  ) => void;
  handleActionMenuClose: () => void;
  theme: any;
}> = ({
  row,
  rowActions,
  directActions,
  menuActions,
  actionMenuAnchor,
  currentRow,
  handleRowAction,
  handleActionMenuClick,
  handleActionMenuClose,
  theme,
}) => (
  <Box sx={{ display: "flex", justifyContent: "center", gap: 0.75 }}>
    {directActions.map((action, actionIndex) => {
      const tone = action.color ? theme.palette[action.color]?.main : undefined;
      return (
        <Tooltip key={actionIndex} title={action.tooltip || action.label}>
          <span>
            <ActionButton
              size="small"
              aria-label={action.label}
              onClick={() => handleRowAction(action, row)}
              disabled={action.disabled && action.disabled(row)}
              sx={
                tone
                  ? {
                      color: tone,
                      "&:hover": {
                        color: tone,
                        backgroundColor: alpha(tone, 0.08),
                        borderColor: alpha(tone, 0.45),
                      },
                    }
                  : undefined
              }
            >
              {action.icon}
            </ActionButton>
          </span>
        </Tooltip>
      );
    })}

    {menuActions.length > 0 && (
      <>
        <Tooltip title="More actions">
          <span>
            <ActionButton
              size="small"
              aria-label="More actions"
              onClick={(e) => handleActionMenuClick(e, row)}
            >
              <MoreVert />
            </ActionButton>
          </span>
        </Tooltip>
        {Boolean(actionMenuAnchor && currentRow?.id === row.id) && (
          <Menu
            anchorEl={actionMenuAnchor}
            open={true}
            onClose={handleActionMenuClose}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
            transformOrigin={{ vertical: "top", horizontal: "right" }}
            PaperProps={{
              sx: {
                borderRadius: 1,
                mt: 0.5,
                minWidth: 200,
              },
            }}
          >
            {menuActions.map((action, actionIndex) => (
              <MenuItem
                key={actionIndex}
                onClick={() => {
                  handleRowAction(action, row);
                  handleActionMenuClose();
                }}
                disabled={action.disabled && action.disabled(row)}
                sx={{
                  borderRadius: "8px",
                  mx: 0.75,
                  my: 0.25,
                  "&:hover": {
                    backgroundColor: alpha(theme.palette.primary.main, 0.06),
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: action.color
                      ? theme.palette[action.color].main
                      : "inherit",
                  }}
                >
                  {action.icon}
                </ListItemIcon>
                <ListItemText
                  primary={action.label}
                  primaryTypographyProps={{ variant: "body2", fontWeight: 500 }}
                />
              </MenuItem>
            ))}
          </Menu>
        )}
      </>
    )}
  </Box>
);

// TableSection Component
export const TableSection: React.FC<{
  columns: Column[];
  paginatedData: any[];
  columnVisibility: Record<string, boolean>;
  sortColumn: string;
  sortDirection: "asc" | "desc";
  selectedRows: string[];
  selectable: boolean;
  showRowNumbers: boolean;
  rowNumberHeader: string;
  rowActions: RowAction[];
  directActions: RowAction[];
  menuActions: RowAction[];
  actionMenuAnchor: HTMLElement | null;
  currentRow: any;
  actionMenuLabel: string;
  actionColumnWidth: number;
  handleSort: (columnId: string) => void;
  handleSelectAll: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleSelectRow: (id: string) => void;
  handleActionMenuClick: (
    event: React.MouseEvent<HTMLElement>,
    row: any,
  ) => void;
  handleActionMenuClose: () => void;
  handleRowAction: (action: RowAction, row: any) => void;
  renderCellContent: (column: Column, row: any) => React.ReactNode;
  idField: string;
  emptyStateMessage: string;
  searchTerm: string;
  filters: Record<string, string>;
  handleClearFilters: () => void;
  theme: any;
  maxHeight: string | number;
  stickyHeader: boolean;
  dense: boolean;
  striped: boolean;
  hover: boolean;
  pageState: number;
  rowsPerPageState: number;
  colSpanCount: number;
}> = ({
  columns,
  paginatedData,
  columnVisibility,
  sortColumn,
  sortDirection,
  selectedRows,
  selectable,
  showRowNumbers,
  rowNumberHeader,
  rowActions,
  directActions,
  menuActions,
  actionMenuAnchor,
  currentRow,
  actionMenuLabel,
  actionColumnWidth,
  handleSort,
  handleSelectAll,
  handleSelectRow,
  handleActionMenuClick,
  handleActionMenuClose,
  handleRowAction,
  renderCellContent,
  idField,
  emptyStateMessage,
  searchTerm,
  filters,
  handleClearFilters,
  theme,
  maxHeight,
  stickyHeader,
  dense,
  striped,
  hover,
  pageState,
  rowsPerPageState,
  colSpanCount,
}) => {
  const minTableWidth = (() => {
    let width = 0;
    if (selectable) width += 60;
    if (showRowNumbers) width += 60;
    columns.forEach((column) => {
      if (columnVisibility[column.id] !== false) {
        width += column.minWidth || 120;
      }
    });
    if (rowActions.length > 0) width += actionColumnWidth;
    return Math.max(width, 720);
  })();

  return (
  <Box
    sx={{
      width: "100%",
      maxWidth: "100%",
      overflowX: "auto",
      overflowY: maxHeight === "none" ? "visible" : "auto",
      maxHeight: maxHeight === "none" ? undefined : maxHeight,
      WebkitOverflowScrolling: "touch",
      scrollbarWidth: "thin",
      "&::-webkit-scrollbar": {
        height: 8,
        width: 8,
      },
      "&::-webkit-scrollbar-thumb": {
        backgroundColor: theme.palette.grey[200],
        borderRadius: 8,
      },
      "&::-webkit-scrollbar-thumb:hover": {
        backgroundColor: theme.palette.grey[400],
      },
    }}
  >
    <TableContainer
      sx={{
        width: "100%",
        maxWidth: "none",
        overflow: "visible",
        border: (theme) => `1px solid ${theme.palette.divider}`,
        borderRadius: "8px",
        bgcolor: "background.paper",
      }}
    >
    <Table
      stickyHeader={stickyHeader}
      size={dense ? "small" : "medium"}
      sx={{ minWidth: minTableWidth }}
    >
      <TableHeader
        columns={columns}
        columnVisibility={columnVisibility}
        sortColumn={sortColumn}
        sortDirection={sortDirection}
        selectable={selectable}
        showRowNumbers={showRowNumbers}
        rowNumberHeader={rowNumberHeader}
        rowActions={rowActions}
        actionMenuLabel={actionMenuLabel}
        actionColumnWidth={actionColumnWidth}
        handleSort={handleSort}
        handleSelectAll={handleSelectAll}
        selectedRows={selectedRows}
        paginatedData={paginatedData}
        idField={idField}
        theme={theme}
      />

      <TableBody>
        {paginatedData.length === 0 ? (
          <EmptyState
            message={emptyStateMessage}
            searchTerm={searchTerm}
            filters={filters}
            onClearFilters={handleClearFilters}
            theme={theme}
            colSpan={colSpanCount}
          />
        ) : (
          paginatedData.map((row, index) => (
            <StyledTableRow
              key={row[idField]}
              selected={selectedRows.includes(row[idField])}
              className={[
                hover ? "MuiTableRow-hover" : "",
                striped && index % 2 === 1 ? "striped-row" : "",
              ].join(" ")}
            >
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    size="small"
                    checked={selectedRows.includes(row[idField])}
                    onChange={() => handleSelectRow(row[idField])}
                    inputProps={{ "aria-label": "Select row" }}
                  />
                </TableCell>
              )}

              {showRowNumbers && (
                <TableCell align="center">
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    fontWeight="500"
                    sx={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {pageState * rowsPerPageState + index + 1}
                  </Typography>
                </TableCell>
              )}

              {columns.map(
                (column) =>
                  columnVisibility[column.id] !== false && (
                    <TableCell
                      key={column.id}
                      align={column.align || "left"}
                      sx={{ py: dense ? 1 : 1.5, verticalAlign: "middle" }}
                    >
                      {renderCellContent(column, row)}
                    </TableCell>
                  ),
              )}

              {rowActions.length > 0 && (
                <TableCell
                  align="center"
                  sx={{
                    py: dense ? 1 : 1.5,
                    width: actionColumnWidth,
                    minWidth: actionColumnWidth,
                    position: "sticky",
                    right: 0,
                    zIndex: 1,
                    boxShadow: `inset 1px 0 0 ${theme.palette.grey[100]}, -6px 0 10px -8px ${alpha(theme.palette.common.black, 0.18)}`,
                  }}
                >
                  <TableRowActions
                    row={row}
                    rowActions={rowActions}
                    directActions={directActions}
                    menuActions={menuActions}
                    actionMenuAnchor={actionMenuAnchor}
                    currentRow={currentRow}
                    handleRowAction={handleRowAction}
                    handleActionMenuClick={handleActionMenuClick}
                    handleActionMenuClose={handleActionMenuClose}
                    theme={theme}
                  />
                </TableCell>
              )}
            </StyledTableRow>
          ))
        )}
      </TableBody>
    </Table>
    </TableContainer>
  </Box>
  );
};

// PaginationSection Component
export const PaginationSection: React.FC<{
  serverSideSorting: boolean;
  totalRowCount: number;
  processedData: any[];
  rowsPerPageState: number;
  pageState: number;
  onPageChange: (event: unknown, newPage: number) => void;
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({
  serverSideSorting,
  totalRowCount,
  processedData,
  rowsPerPageState,
  pageState,
  onPageChange,
  onRowsPerPageChange,
}) => (
  <TablePagination
    rowsPerPageOptions={[5, 10, 25, 50, 100]}
    component="div"
    count={serverSideSorting ? totalRowCount : processedData.length}
    rowsPerPage={rowsPerPageState}
    page={pageState}
    onPageChange={onPageChange}
    onRowsPerPageChange={onRowsPerPageChange}
    labelRowsPerPage="Rows per page:"
    showFirstButton
    showLastButton
    sx={{
      width: "100%",
      overflowX: "auto",
      borderTop: 1,
      borderColor: "divider",
      bgcolor: "grey.50",
      "& .MuiTablePagination-toolbar": {
        minHeight: 56,
        pl: { xs: 1, sm: 2 },
        pr: { xs: 1, sm: 1.5 },
        flexWrap: "wrap",
        justifyContent: { xs: "center", sm: "flex-end" },
        rowGap: 0.5,
      },
      "& .MuiTablePagination-spacer": { display: { xs: "none", sm: "block" } },
      "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
        {
          fontWeight: 500,
          color: "text.secondary",
          fontSize: "0.8125rem",
          m: 0,
        },
      "& .MuiTablePagination-input": {
        mr: { xs: 1, sm: 3 },
        ml: 1,
        border: 1,
        borderColor: "divider",
        borderRadius: 2,
        bgcolor: "background.paper",
        fontSize: "0.8125rem",
      },
      "& .MuiTablePagination-actions": {
        ml: { xs: 0.5, sm: 2 },
        "& .MuiIconButton-root": { p: 0.75 },
      },
    }}
  />
);

// FilterMenu Component
export const FilterMenu: React.FC<{
  filterAnchor: HTMLElement | null;
  setFilterAnchor: (anchor: HTMLElement | null) => void;
  columns: Column[];
  columnVisibility: Record<string, boolean>;
  filters: Record<string, string>;
  handleFilterChange: (columnId: string, value: string) => void;
  handleClearFilters: () => void;
  searchTerm: string;
  theme: any;
}> = ({
  filterAnchor,
  setFilterAnchor,
  columns,
  columnVisibility,
  filters,
  handleFilterChange,
  handleClearFilters,
  searchTerm,
  theme,
}) => (
  <Menu
    anchorEl={filterAnchor}
    open={Boolean(filterAnchor)}
    onClose={() => setFilterAnchor(null)}
    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    transformOrigin={{ vertical: "top", horizontal: "right" }}
    PaperProps={{
      sx: {
        borderRadius: "14px",
        mt: 1,
        width: 320,
        maxWidth: "calc(100vw - 24px)",
      },
    }}
  >
    <Box sx={{ p: 2.5 }}>
      <Typography variant="subtitle1" fontWeight={700} color="text.primary">
        Filters
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Narrow results by column
      </Typography>
      <Divider sx={{ my: 2 }} />
      {columns
        .filter(
          (column) =>
            column.filterable && columnVisibility[column.id] !== false,
        )
        .map((column) => (
          <Box key={column.id} sx={{ mb: 2.5 }}>
            {column.filterOptions ? (
              <FormControl fullWidth size="small">
                <InputLabel>{column.label}</InputLabel>
                <Select
                  value={filters[column.id] || ""}
                  onChange={(e) =>
                    handleFilterChange(column.id, e.target.value)
                  }
                  label={column.label}
                  sx={{ borderRadius: "8px" }}
                >
                  <MenuItem value="">All</MenuItem>
                  {column.filterOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            ) : (
              <TextField
                size="small"
                fullWidth
                label={column.label}
                value={filters[column.id] || ""}
                onChange={(e) => handleFilterChange(column.id, e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                  },
                }}
              />
            )}
          </Box>
        ))}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mt: 3,
          gap: 1,
        }}
      >
        <Button
          variant="outlined"
          onClick={handleClearFilters}
          disabled={Object.keys(filters).length === 0 && !searchTerm}
          sx={{ borderRadius: "8px", flex: 1 }}
        >
          Clear All
        </Button>
        <Button
          variant="contained"
          onClick={() => setFilterAnchor(null)}
          sx={{ borderRadius: "8px", flex: 1 }}
        >
          Apply
        </Button>
      </Box>
    </Box>
  </Menu>
);

// ColumnVisibilityMenu Component
export const ColumnVisibilityMenu: React.FC<{
  columnMenuAnchor: HTMLElement | null;
  setColumnMenuAnchor: (anchor: HTMLElement | null) => void;
  columns: Column[];
  columnVisibility: Record<string, boolean>;
  handleToggleColumnVisibility: (columnId: string) => void;
  theme: any;
}> = ({
  columnMenuAnchor,
  setColumnMenuAnchor,
  columns,
  columnVisibility,
  handleToggleColumnVisibility,
  theme,
}) => (
  <Menu
    anchorEl={columnMenuAnchor}
    open={Boolean(columnMenuAnchor)}
    onClose={() => setColumnMenuAnchor(null)}
    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    transformOrigin={{ vertical: "top", horizontal: "right" }}
    PaperProps={{
      sx: {
        borderRadius: "14px",
        mt: 1,
        width: 240,
        maxWidth: "calc(100vw - 24px)",
      },
    }}
  >
    <Box sx={{ p: 1.5 }}>
      <Typography variant="subtitle1" fontWeight={700} color="text.primary" sx={{ px: 1 }}>
        Columns
      </Typography>
      <Divider sx={{ my: 1 }} />
      {columns.map((column) => (
        <MenuItem
          key={column.id}
          onClick={() => handleToggleColumnVisibility(column.id)}
          sx={{
            borderRadius: "8px",
            py: 0.25,
            "&:hover": {
              backgroundColor: alpha(theme.palette.primary.main, 0.06),
            },
          }}
        >
          <ListItemIcon sx={{ minWidth: 36 }}>
            <Checkbox
              checked={columnVisibility[column.id] !== false}
              size="small"
              sx={{ p: 0.5 }}
            />
          </ListItemIcon>
          <ListItemText
            primary={column.label}
            primaryTypographyProps={{
              variant: "body2",
              fontWeight: 500,
            }}
          />
        </MenuItem>
      ))}
    </Box>
  </Menu>
);
