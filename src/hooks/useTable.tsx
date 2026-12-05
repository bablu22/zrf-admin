import { BulkAction, Column, RowAction } from "@/types/table";
import { CheckCircle, Error } from "@mui/icons-material";
import {
  Avatar,
  Box,
  Chip,
  LinearProgress,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";

interface UseBNPTableProps {
  columns: Column[];
  data: any[];
  page: number;
  rowsPerPage: number;
  onPageChange?: (newPage: number) => void;
  onRowsPerPageChange?: (newRowsPerPage: number) => void;
  onSortChange?: (columnId: string, direction: "asc" | "desc") => void;
  onSearchChange?: (value: string) => void;
  onFilterChange?: (columnId: string, value: string) => void;
  onClearFilters?: () => void;
  rowCount?: number;
  rowActions: RowAction[];
  bulkActions: BulkAction[];
  selectable: boolean;
  serverSideSorting: boolean;
  idField: string;
  defaultSortColumn: string;
  defaultSortDirection: "asc" | "desc";
  sortable: boolean;
  pagination: boolean;
  searchable: boolean;
  filterable: boolean;
  striped: boolean;
  hover: boolean;
  dense: boolean;
  showRowNumbers: boolean;
  actionColumnWidth: number;
  actionMenuLabel: string;
}

export const useBNPTable = ({
  columns,
  data,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  onSortChange,
  onSearchChange,
  onFilterChange,
  onClearFilters,
  rowCount,
  rowActions,
  bulkActions,
  selectable,
  serverSideSorting,
  idField,
  defaultSortColumn,
  defaultSortDirection,
  sortable,
  pagination,
  searchable,
  filterable,
  striped,

  hover,
  dense,
  showRowNumbers,
  actionColumnWidth,
  actionMenuLabel,
}: UseBNPTableProps) => {
  const theme = useTheme();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [sortColumn, setSortColumn] = useState(defaultSortColumn || "");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">(
    defaultSortDirection,
  );
  const [filterAnchor, setFilterAnchor] = useState<null | HTMLElement>(null);
  const [columnMenuAnchor, setColumnMenuAnchor] = useState<null | HTMLElement>(
    null,
  );
  const [actionMenuAnchor, setActionMenuAnchor] = useState<null | HTMLElement>(
    null,
  );
  const [currentRow, setCurrentRow] = useState<any>(null);
  const [columnVisibility, setColumnVisibility] = useState<
    Record<string, boolean>
  >(
    columns.reduce(
      (acc, column) => ({ ...acc, [column.id]: column.visible !== false }),
      {},
    ),
  );
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [pageState, setPageState] = useState(page);
  const [rowsPerPageState, setRowsPerPageState] = useState(rowsPerPage);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(
    null,
  );

  // Rows from previously visited pages are remembered so server-paginated
  // tables can hand every selected row (not just the current page) to bulk actions.
  const [rowCache, setRowCache] = useState<Map<string, any>>(new Map());
  useEffect(() => {
    setRowCache((prev) => {
      const next = new Map(prev);
      data.forEach((row) => next.set(row[idField], row));
      return next;
    });
  }, [data, idField]);

  const selectedData = useMemo(
    () => selectedRows.map((id) => rowCache.get(id)).filter(Boolean),
    [selectedRows, rowCache],
  );

  // Sync with props
  useEffect(() => {
    setPageState(page);
  }, [page]);

  useEffect(() => {
    setRowsPerPageState(rowsPerPage);
  }, [rowsPerPage]);

  // Filter and sort data
  const processedData = useMemo(() => {
    let filteredData = [...data];

    // Apply search filter (only for client-side filtering when not using server-side)
    if (searchTerm && !serverSideSorting) {
      filteredData = filteredData.filter((row) =>
        columns.some((column) => {
          if (!column.visible && column.visible !== undefined) return false;
          const value = row[column.id];
          return (
            value !== null &&
            value !== undefined &&
            String(value).toLowerCase().includes(searchTerm.toLowerCase())
          );
        }),
      );
    }

    // Apply column filters (client-side only)
    if (!serverSideSorting) {
      Object.entries(filters).forEach(([columnId, filterValue]) => {
        if (filterValue) {
          filteredData = filteredData.filter((row) => {
            const value = row[columnId];
            return (
              value !== null &&
              value !== undefined &&
              String(value).toLowerCase().includes(filterValue.toLowerCase())
            );
          });
        }
      });
    }

    // Apply sorting (client-side only when not using server-side sorting)
    if (sortColumn && !serverSideSorting) {
      filteredData.sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];

        if (aValue === null || aValue === undefined) return 1;
        if (bValue === null || bValue === undefined) return -1;

        let comparison = 0;
        if (typeof aValue === "number" && typeof bValue === "number") {
          comparison = aValue - bValue;
        } else {
          comparison = String(aValue).localeCompare(String(bValue));
        }

        return sortDirection === "asc" ? comparison : -comparison;
      });
    }

    return filteredData;
  }, [
    data,
    searchTerm,
    filters,
    sortColumn,
    sortDirection,
    columns,
    serverSideSorting,
  ]);

  // Pagination
  const paginatedData = useMemo(() => {
    if (!pagination || serverSideSorting) return processedData;
    const startIndex = pageState * rowsPerPageState;
    return processedData.slice(startIndex, startIndex + rowsPerPageState);
  }, [
    processedData,
    pageState,
    rowsPerPageState,
    pagination,
    serverSideSorting,
  ]);

  // Calculate total rows count
  const totalRowCount = serverSideSorting
    ? rowCount ?? (data.length > 0 ? data.length : 0)
    : processedData.length;

  // Separate row actions
  const directActions = rowActions.filter(
    (action) =>
      !action.inMenu || action.alwaysShow || action.label === "Delete",
  );
  const menuActions = rowActions.filter(
    (action) =>
      action.inMenu && action.label !== "Delete" && !action.alwaysShow,
  );

  // Get visible columns
  const getVisibleColumns = () =>
    columns.filter((col) => columnVisibility[col.id] !== false);

  // Calculate column span count
  const colSpanCount =
    getVisibleColumns().length +
    (showRowNumbers ? 1 : 0) +
    (selectable ? 1 : 0) +
    (rowActions.length > 0 ? 1 : 0);
  const renderCellContent = (column: Column, row: any) => {
    const value = row[column.id];

    if (column.render) {
      return column.render(row);
    }

    if (column.format) {
      return column.format(value);
    }

    switch (column.type) {
      case "boolean":
        return (
          <Box sx={{ display: "flex", justifyContent: "center" }}>
            {value ? (
              <CheckCircle color="success" fontSize="small" />
            ) : (
              <Error color="error" fontSize="small" />
            )}
          </Box>
        );

      case "status":
        const getStatusConfig = (status: string) => {
          switch (status?.toLowerCase()) {
            case "active":
            case "completed":
            case "success":
            case "paid":
              return { color: "success", label: status || "Active" };
            case "inactive":
            case "pending":
            case "warning":
            case "partial":
              return { color: "warning", label: status || "Pending" };
            case "error":
            case "failed":
            case "cancelled":
            case "unpaid":
              return { color: "error", label: status || "Error" };
            default:
              return { color: "default", label: status || "Unknown" };
          }
        };

        const statusConfig = getStatusConfig(value);
        return (
          <Chip
            label={statusConfig.label}
            color={statusConfig.color as any}
            size="small"
            variant="filled"
            sx={{
              fontWeight: "bold",
              borderRadius: "6px",
              boxShadow: theme.shadows[1],
            }}
          />
        );

      case "date":
        try {
          return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="body2">
                {format(new Date(value), "MMM dd, yyyy")}
              </Typography>
            </Box>
          );
        } catch (e) {
          return value;
        }

      case "avatar":
        return (
          <Avatar
            sx={{
              width: 36,
              height: 36,
              boxShadow: theme.shadows[1],
              border: `2px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            }}
            src={value}
          >
            {row.name?.charAt(0) || "U"}
          </Avatar>
        );

      case "progress":
        const percentage = Math.min(100, Math.max(0, Number(value) || 0));
        return (
          <Box sx={{ minWidth: 120 }}>
            <LinearProgress
              variant="determinate"
              value={percentage}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                "& .MuiLinearProgress-bar": {
                  borderRadius: 4,
                  background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                },
              }}
            />
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ mt: 0.5, display: "block" }}
            >
              {percentage.toFixed(0)}%
            </Typography>
          </Box>
        );

      default:
        return (
          <Typography variant="body2" noWrap>
            {value}
          </Typography>
        );
    }
  };
  const handleSort = (columnId: string) => {
    if (!sortable) return;

    const isAsc = sortColumn === columnId && sortDirection === "asc";
    const newDirection = isAsc ? "desc" : "asc";

    setSortDirection(newDirection);
    setSortColumn(columnId);

    if (serverSideSorting && onSortChange) {
      onSortChange(columnId, newDirection);
    }
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    const pageIds = paginatedData.map((row) => row[idField]);
    if (event.target.checked) {
      setSelectedRows((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      setSelectedRows((prev) => prev.filter((id) => !pageIds.includes(id)));
    }
  };

  const clearSelection = () => setSelectedRows([]);

  const handleSelectRow = (id: string) => {
    const newSelectedRows = selectedRows.includes(id)
      ? selectedRows.filter((rowId) => rowId !== id)
      : [...selectedRows, id];
    setSelectedRows(newSelectedRows);
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPageState(newPage);
    if (onPageChange) onPageChange(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const newRowsPerPage = parseInt(event.target.value, 10);
    setRowsPerPageState(newRowsPerPage);
    setPageState(0);
    if (onRowsPerPageChange) onRowsPerPageChange(newRowsPerPage);
  };

  const handleFilterChange = (columnId: string, value: string) => {
    setFilters((prev) => {
      const next = { ...prev };
      if (value) {
        next[columnId] = value;
      } else {
        delete next[columnId];
      }
      return next;
    });
    onFilterChange?.(columnId, value);
  };

  const handleClearFilters = () => {
    Object.entries(filters).forEach(([columnId, value]) => {
      if (value) {
        onFilterChange?.(columnId, "");
      }
    });
    setFilters({});
    setSearchTerm("");
    onSearchChange?.("");
    onClearFilters?.();
  };

  const handleToggleColumnVisibility = (columnId: string) => {
    setColumnVisibility((prev) => ({ ...prev, [columnId]: !prev[columnId] }));
  };

  const handleRowAction = (action: RowAction, row: any) => {
    if (action.disabled && action.disabled(row)) return;
    action.onClick(row);
  };

  const handleBulkAction = (action: BulkAction) => {
    if (action.disabled && action.disabled(selectedData)) return;
    action.onClick(selectedData, { clearSelection });
  };

  const handleActionMenuClick = (
    event: React.MouseEvent<HTMLElement>,
    row: any,
  ) => {
    setActionMenuAnchor(event.currentTarget);
    setCurrentRow(row);
  };

  const handleActionMenuClose = () => {
    setActionMenuAnchor(null);
    setCurrentRow(null);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (searchTimeout) clearTimeout(searchTimeout);
    const timeout = setTimeout(() => onSearchChange?.(value), 500);
    setSearchTimeout(timeout);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    onSearchChange?.("");
    if (searchTimeout) clearTimeout(searchTimeout);
  };

  return {
    searchTerm,
    selectedRows,
    selectedData,
    clearSelection,
    sortColumn,
    sortDirection,
    filterAnchor,
    columnMenuAnchor,
    actionMenuAnchor,
    currentRow,
    columnVisibility,
    filters,
    pageState,
    rowsPerPageState,
    processedData,
    paginatedData,
    totalRowCount,
    directActions,
    menuActions,
    handleSort,
    handleSelectAll,
    handleSelectRow,
    handleChangePage,
    handleChangeRowsPerPage,
    handleFilterChange,
    handleClearFilters,
    handleToggleColumnVisibility,
    handleRowAction,
    handleBulkAction,
    handleActionMenuClick,
    handleActionMenuClose,
    handleSearchChange,
    handleClearSearch,
    setFilterAnchor,
    setColumnMenuAnchor,
    getVisibleColumns,
    colSpanCount,
    renderCellContent,
  };
};
