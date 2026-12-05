"use client";
import PageContainer from "@/app/(Dashboard)/components/container/PageContainer";
import Loading from "@/components/Loading/Loading";
import BNPTable from "@/components/Table/Table";

import {
    useDeleteRegistrationMutation,
    useGetAllRegistrationQuery,
    useGetRegistrationStatsQuery,
} from "@/redux/api/registrationApi";
import { TRegistration, TRegistrationStatus } from "@/types/registration";
import { getStatusMeta, registrationStatusOptions } from "@/constant/registrationStatus";
import { Column, RowAction, BulkAction } from "@/types/table";
import {
    Delete,
    Edit,
    Visibility,
    Pending,
    MarkEmailRead,
    History,
    PictureAsPdf,
    TableChart,
    Download,
    AssignmentInd,
    CheckCircle,
    EmojiEvents,
    Cancel,
    Flag,
    Groups,
    Person,
    Place,
    Clear,
    FilterAlt,
} from "@mui/icons-material";
import {
    Avatar,
    Box,
    Button,
    ButtonBase,
    Chip,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Typography,
    Stack,
    Tooltip,
    alpha,
} from "@mui/material";
import { useMemo, useState, useCallback, ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import Swal from "sweetalert2";
import StatusEmailDialog from "./StatusEmailDialog";
import EmailActivityDialog from "./EmailActivityDialog";
import BNPModal from "@/components/Shared/Modal/BNPModal";
import ViewDetailsContent from "./ViewDetailsContent";
import { divisions } from "@/constant";
import {
    buildRegistrationQueryParams,
    fetchAllRegistrations,
} from "@/utils/fetchAllRegistrations";
import {
    exportSingleRegistrationToExcel,
    exportSingleRegistrationToPdf,
    exportRegistrationsToExcel,
    exportRegistrationsToCsv,
} from "@/utils/registrationExport";

const statusIcons: Partial<Record<TRegistrationStatus, ReactNode>> = {
    pending: <Pending fontSize="small" />,
    approved: <CheckCircle fontSize="small" />,
    divisional_selected: <Flag fontSize="small" />,
    final_selected: <EmojiEvents fontSize="small" />,
    rejected: <Cancel fontSize="small" />,
};

const getInitials = (name?: string) =>
    (name || "?")
        .replace(/^(dr|md|mr|mrs|ms)\.?\s+/i, "")
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

const StatCard = ({
    label,
    count,
    color,
    icon,
    active,
    onClick,
}: {
    label: string;
    count: number;
    color: string;
    icon: ReactNode;
    active: boolean;
    onClick: () => void;
}) => (
    <ButtonBase
        onClick={onClick}
        aria-pressed={active}
        sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: 1.5,
            p: { xs: 1.5, sm: 2 },
            textAlign: "left",
            borderRadius: 1,
            bgcolor: "background.paper",
            border: "1px solid",
            borderColor: active ? alpha(color, 0.55) : "divider",
            boxShadow: active ? `0 0 0 3px ${alpha(color, 0.12)}` : "0 1px 2px rgba(15,23,42,0.05)",
            transition: "border-color 0.15s, box-shadow 0.15s, transform 0.15s",
            "&:hover": {
                borderColor: alpha(color, 0.45),
                transform: "translateY(-1px)",
            },
        }}
    >
        <Box
            sx={{
                width: { xs: 34, sm: 40 },
                height: { xs: 34, sm: 40 },
                borderRadius: 1,
                display: "grid",
                placeItems: "center",
                color,
                bgcolor: alpha(color, 0.1),
                flexShrink: 0,
            }}
        >
            {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
            <Typography
                sx={{
                    fontSize: { xs: "1.15rem", sm: "1.4rem" },
                    fontWeight: 700,
                    lineHeight: 1.15,
                    color: "text.primary",
                    fontVariantNumeric: "tabular-nums",
                }}
            >
                {count.toLocaleString()}
            </Typography>
            <Typography noWrap sx={{ fontSize: { xs: "0.72rem", sm: "0.78rem" }, color: "text.secondary", fontWeight: 500 }}>
                {label}
            </Typography>
        </Box>
    </ButtonBase>
);

const Registration = () => {
    const router = useRouter();
    const pathname = usePathname();
    const [currentPage, setCurrentPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [searchTerm, setSearchTerm] = useState("");
    const [filters, setFilters] = useState<Record<string, string>>({});
    const [sortConfig, setSortConfig] = useState({ column: "createdAt", direction: "desc" as "asc" | "desc" });
    const [exportingId, setExportingId] = useState<string | null>(null);
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [selectedRegistration, setSelectedRegistration] = useState<TRegistration | null>(null);
    const [statusDialog, setStatusDialog] = useState<{
        open: boolean;
        rows: TRegistration[];
        initialStatus?: TRegistrationStatus;
        clearSelection?: () => void;
    }>({ open: false, rows: [] });
    const [activityOpen, setActivityOpen] = useState(false);

    const sortParam = useMemo(() => {
        const prefix = sortConfig.direction === "desc" ? "-" : "";
        return `${prefix}${sortConfig.column}`;
    }, [sortConfig]);

    const queryParams = useMemo(
        () =>
            buildRegistrationQueryParams({
                page: currentPage + 1,
                limit: rowsPerPage,
                sort: sortParam,
                searchTerm,
                filters,
            }),
        [currentPage, rowsPerPage, searchTerm, filters, sortParam],
    );

    const {
        data: registrationData,
        isLoading,
        refetch,
    } = useGetAllRegistrationQuery(queryParams);

    const [deleteRegistration] = useDeleteRegistrationMutation();
    const { data: stats } = useGetRegistrationStatsQuery();

    // Handle filter change from table
    const handleFilterChange = (columnId: any, value: any) => {
        setFilters(prev => {
            const newFilters = { ...prev };
            if (value) {
                newFilters[columnId] = value;
            } else {
                delete newFilters[columnId];
            }
            return newFilters;
        });
        setCurrentPage(0);
    };

    // Handle file download
    const handleDownload = async (fileUrl: string, fileName: string) => {
        try {
            const response = await fetch(fileUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            toast.success(`Downloading ${fileName}...`);
        } catch (error) {
            toast.error("Failed to download file");
        }
    };

    // Get file name from URL
    const getFileNameFromUrl = (url: string) => {
        return url.split('/').pop() || 'file';
    };

    // Handle view details
    const handleViewDetails = (row: TRegistration) => {
        setSelectedRegistration(row);
        setViewDialogOpen(true);
    };

    // Navigate to dedicated edit page (avoids MUI Dialog Portal + React HotReload issues)
    const handleEditRegistration = (row: TRegistration) => {
        setViewDialogOpen(false);
        router.push(`${pathname}/${row._id}/edit`);
    };

    const openStatusDialog = (
        rows: TRegistration[],
        clearSelection?: () => void,
        initialStatus?: TRegistrationStatus,
    ) => {
        setViewDialogOpen(false);
        setStatusDialog({ open: true, rows, clearSelection, initialStatus });
    };

    const handleStatusQuickFilter = (status: TRegistrationStatus) => {
        handleFilterChange("status", filters.status === status ? "" : status);
    };

    // Handle delete
    const handleDelete = async (row: TRegistration) => {
        Swal.fire({
            title: "Are you sure?",
            text: `You want to delete registration for "${row.full_name}"!`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const deleteResult = await deleteRegistration(row._id).unwrap();

                    if (deleteResult.success) {
                        Swal.fire({
                            title: "Deleted!",
                            text: "Registration has been deleted successfully.",
                            icon: "success",
                            timer: 2000,
                            showConfirmButton: false,
                        });
                        refetch();
                    }
                } catch (err: any) {
                    toast.error(err?.data?.message || "Failed to delete registration");
                    Swal.fire({
                        title: "Error!",
                        text: err?.data?.message || "Failed to delete registration",
                        icon: "error",
                    });
                }
            }
        });
    };

    const handleExportSingleExcel = useCallback((row: TRegistration) => {
        try {
            exportSingleRegistrationToExcel(row);
            toast.success(`Excel exported for ${row.full_name}`);
        } catch {
            toast.error("Failed to export Excel");
        }
    }, []);

    const handleExportSinglePdf = useCallback(async (row: TRegistration) => {
        try {
            setExportingId(row._id);
            await exportSingleRegistrationToPdf(row);
            toast.success(`PDF exported for ${row.full_name}`);
        } catch (error: any) {
            toast.error(error?.message || "Failed to export PDF");
        } finally {
            setExportingId(null);
        }
    }, []);

    const getStatusChip = (status: string) => {
        const meta = getStatusMeta(status);
        return (
            <Box
                component="span"
                sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.75,
                    px: 1.25,
                    py: 0.4,
                    borderRadius: 999,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    whiteSpace: "nowrap",
                    color: meta.hex,
                    bgcolor: alpha(meta.hex, 0.1),
                    border: `1px solid ${alpha(meta.hex, 0.2)}`,
                }}
            >
                <Box component="span" sx={{ width: 6, height: 6, borderRadius: "50%", bgcolor: meta.hex }} />
                {meta.label}
            </Box>
        );
    };

    // Define columns for the registration table
    const columns: Column[] = useMemo(() => [
        {
            id: "full_name",
            label: "Full Name",
            align: "left",
            minWidth: 230,
            filterable: true,
            sortable: true,
            render: (row: TRegistration) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
                    <Avatar
                        sx={{
                            width: 34,
                            height: 34,
                            fontSize: "0.8rem",
                            fontWeight: 700,
                            bgcolor: "primary.light",
                            color: "primary.main",
                            flexShrink: 0,
                        }}
                    >
                        {getInitials(row.full_name)}
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" noWrap sx={{ fontWeight: 600, color: "text.primary", maxWidth: 200 }}>
                            {row.full_name}
                        </Typography>
                        <Typography variant="caption" noWrap component="p" sx={{ color: "text.secondary", maxWidth: 200 }}>
                            {row.email}
                        </Typography>
                    </Box>
                </Box>
            ),
        },
        {
            id: "project_title",
            label: "Project Title",
            align: "left",
            minWidth: 220,
            filterable: true,
            sortable: true,
            render: (row: TRegistration) => (
                <Tooltip title={row.project_title || ""} placement="top-start" enterDelay={400}>
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: 500,
                            color: "text.primary",
                            maxWidth: 260,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                        }}
                    >
                        {row.project_title}
                    </Typography>
                </Tooltip>
            ),
        },
        {
            id: "institution_name",
            label: "Institution",
            align: "left",
            minWidth: 200,
            filterable: true,
            render: (row: TRegistration) => (
                <Box sx={{ maxWidth: 240 }}>
                    <Typography
                        variant="body2"
                        sx={{
                            color: "text.primary",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                        }}
                    >
                        {row.institution_name}
                    </Typography>
                    {row.current_class_year && (
                        <Typography variant="caption" noWrap component="p" sx={{ color: "text.secondary" }}>
                            {row.current_class_year}
                        </Typography>
                    )}
                </Box>
            ),
        },
        {
            id: "division",
            label: "Division",
            align: "left",
            minWidth: 110,
            filterable: true,
            sortable: true,
            filterOptions: divisions.map(division => ({
                value: division,
                label: division
            })),
            render: (row: TRegistration) => (
                <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, color: "text.primary" }}>
                    <Place sx={{ fontSize: 15, color: "text.secondary" }} />
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {row.division}
                    </Typography>
                </Box>
            ),
        },
        {
            id: "team_info",
            label: "Team",
            align: "left",
            minWidth: 120,
            render: (row: TRegistration) => (
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Box
                        sx={{
                            width: 28,
                            height: 28,
                            borderRadius: 1,
                            display: "grid",
                            placeItems: "center",
                            bgcolor: row.is_team_project ? "#EEF2FF" : "grey.100",
                            color: row.is_team_project ? "#4F46E5" : "text.secondary",
                            flexShrink: 0,
                        }}
                    >
                        {row.is_team_project ? <Groups sx={{ fontSize: 16 }} /> : <Person sx={{ fontSize: 16 }} />}
                    </Box>
                    <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: "text.primary", lineHeight: 1.3 }}>
                            {row.is_team_project ? "Team" : "Individual"}
                        </Typography>
                        {row.is_team_project && (
                            <Typography variant="caption" sx={{ color: "text.secondary" }}>
                                {row.team_member_count} members
                            </Typography>
                        )}
                    </Box>
                </Box>
            ),
        },
        {
            id: "contact",
            label: "Contact",
            align: "left",
            minWidth: 140,
            render: (row: TRegistration) => (
                <Box>
                    <Typography variant="body2" sx={{ color: "text.primary", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
                        {row.mobile_number}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary" }}>
                        {row.district}
                    </Typography>
                </Box>
            ),
        },
        {
            id: "status",
            label: "Status",
            align: "left",
            minWidth: 140,
            sortable: true,
            filterable: true,
            filterOptions: registrationStatusOptions,
            render: (row: TRegistration) => getStatusChip(row.status),
        },
        {
            id: "createdAt",
            label: "Submitted",
            align: "left",
            minWidth: 120,
            type: "date",
            sortable: true,
            render: (row: TRegistration) => {
                const date = new Date(row.createdAt);
                const today = new Date();
                const yesterday = new Date(today);
                yesterday.setDate(yesterday.getDate() - 1);

                let displayDate;
                if (date.toDateString() === today.toDateString()) {
                    displayDate = "Today";
                } else if (date.toDateString() === yesterday.toDateString()) {
                    displayDate = "Yesterday";
                } else {
                    displayDate = date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                    });
                }

                return (
                    <Box sx={{ whiteSpace: "nowrap" }}>
                        <Typography variant="body2" sx={{ fontWeight: 500, color: "text.primary" }}>
                            {displayDate}
                        </Typography>
                        <Typography variant="caption" sx={{ color: "text.secondary" }}>
                            {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                    </Box>
                );
            },
        },
    ], []);

    // Define row actions — View & Edit & Delete visible directly, extra actions in ⋮ menu
    const rowActions: RowAction[] = useMemo(() => [
        {
            label: "View Details",
            icon: <Visibility fontSize="small" />,
            color: "info",
            onClick: (row: TRegistration) => handleViewDetails(row),
            tooltip: "View Registration Details",
            inMenu: false,
        },
        {
            label: "Edit Registration",
            icon: <Edit fontSize="small" />,
            color: "primary",
            onClick: (row: TRegistration) => handleEditRegistration(row),
            tooltip: "Update / Edit Registration",
            inMenu: false,
        },
        {
            label: "Delete",
            icon: <Delete fontSize="small" />,
            color: "error",
            onClick: (row: TRegistration) => handleDelete(row),
            tooltip: "Delete Registration",
            inMenu: false,
        },
        {
            label: "Change Status / Email",
            icon: <Pending fontSize="small" />,
            color: "warning",
            onClick: (row: TRegistration) => openStatusDialog([row]),
            inMenu: true,
        },
        {
            label: "Export Excel",
            icon: <TableChart fontSize="small" />,
            color: "success",
            onClick: (row: TRegistration) => handleExportSingleExcel(row),
            inMenu: true,
        },
        {
            label: "Export PDF",
            icon: <PictureAsPdf fontSize="small" />,
            color: "warning",
            onClick: (row: TRegistration) => handleExportSinglePdf(row),
            inMenu: true,
            disabled: (row: TRegistration) => exportingId === row._id,
        },
    ], [handleExportSingleExcel, handleExportSinglePdf, exportingId]);

    // Extract data from the response structure
    const tableData = useMemo(() => {
        if (!registrationData?.data?.registrations) return [];

        return registrationData.data.registrations.map((registration: TRegistration) => ({
            id: registration._id,
            ...registration,
        }));
    }, [registrationData]);

    const handleExportSelectedExcel = useCallback((selectedRows: TRegistration[]) => {
        if (!selectedRows || selectedRows.length === 0) {
            toast.error("Please select at least one row to export");
            return;
        }
        try {
            exportRegistrationsToExcel(
                selectedRows,
                `selected_registrations_${selectedRows.length}_${new Date().toISOString().slice(0, 10)}.xlsx`
            );
            toast.success(`Exported ${selectedRows.length} selected registration(s) to Excel`);
        } catch (err: any) {
            toast.error(err?.message || "Failed to export selected registrations");
        }
    }, []);

    const handleExportSelectedCsv = useCallback((selectedRows: TRegistration[]) => {
        if (!selectedRows || selectedRows.length === 0) {
            toast.error("Please select at least one row to export");
            return;
        }
        try {
            exportRegistrationsToCsv(
                selectedRows,
                `selected_registrations_${selectedRows.length}_${new Date().toISOString().slice(0, 10)}.csv`
            );
            toast.success(`Exported ${selectedRows.length} selected registration(s) to CSV`);
        } catch (err: any) {
            toast.error(err?.message || "Failed to export selected registrations");
        }
    }, []);

    const handleExportFullTableExcel = useCallback(async () => {
        const toastId = toast.loading("Fetching matching registrations for Excel export...");
        try {
            const { registrations, truncated, total, maxExportable } =
                await fetchAllRegistrations(
                    buildRegistrationQueryParams({
                        page: 1,
                        limit: 200,
                        sort: sortParam,
                        searchTerm,
                        filters,
                    }),
                );

            if (!registrations.length) {
                toast.error("No matching registrations to export", { id: toastId });
                return;
            }

            exportRegistrationsToExcel(
                registrations,
                `matching_registrations_${registrations.length}_${new Date().toISOString().slice(0, 10)}.xlsx`,
            );

            if (truncated) {
                toast.warning(
                    `Exported ${registrations.length} of ${total ?? "many"} matching registrations (cap ${maxExportable}). Narrow filters to export the rest.`,
                    { id: toastId, duration: 8000 },
                );
            } else {
                toast.success(
                    `Exported ${registrations.length} matching registration(s) to Excel`,
                    { id: toastId },
                );
            }
        } catch (err: any) {
            toast.error(err?.message || "Failed to export matching registrations to Excel", { id: toastId });
        }
    }, [sortParam, searchTerm, filters]);

    const handleExportFullTableCsv = useCallback(async () => {
        const toastId = toast.loading("Fetching matching registrations for CSV export...");
        try {
            const { registrations, truncated, total, maxExportable } =
                await fetchAllRegistrations(
                    buildRegistrationQueryParams({
                        page: 1,
                        limit: 200,
                        sort: sortParam,
                        searchTerm,
                        filters,
                    }),
                );

            if (!registrations.length) {
                toast.error("No matching registrations to export", { id: toastId });
                return;
            }

            exportRegistrationsToCsv(
                registrations,
                `matching_registrations_${registrations.length}_${new Date().toISOString().slice(0, 10)}.csv`,
            );

            if (truncated) {
                toast.warning(
                    `Exported ${registrations.length} of ${total ?? "many"} matching registrations (cap ${maxExportable}). Narrow filters to export the rest.`,
                    { id: toastId, duration: 8000 },
                );
            } else {
                toast.success(
                    `Exported ${registrations.length} matching registration(s) to CSV`,
                    { id: toastId },
                );
            }
        } catch (err: any) {
            toast.error(err?.message || "Failed to export matching registrations to CSV", { id: toastId });
        }
    }, [sortParam, searchTerm, filters]);

    const handleExportCurrentPageExcel = useCallback(() => {
        if (!tableData.length) {
            toast.error("No registrations available to export");
            return;
        }
        try {
            exportRegistrationsToExcel(
                tableData,
                `registrations_page_${currentPage + 1}_${new Date().toISOString().slice(0, 10)}.xlsx`
            );
            toast.success(`Exported page ${currentPage + 1} (${tableData.length} rows) to Excel`);
        } catch (err: any) {
            toast.error(err?.message || "Failed to export current page to Excel");
        }
    }, [tableData, currentPage]);

    const handleExportCurrentPageCsv = useCallback(() => {
        if (!tableData.length) {
            toast.error("No registrations available to export");
            return;
        }
        try {
            exportRegistrationsToCsv(
                tableData,
                `registrations_page_${currentPage + 1}_${new Date().toISOString().slice(0, 10)}.csv`
            );
            toast.success(`Exported page ${currentPage + 1} (${tableData.length} rows) to CSV`);
        } catch (err: any) {
            toast.error(err?.message || "Failed to export current page to CSV");
        }
    }, [tableData, currentPage]);

    const bulkActions: BulkAction[] = useMemo(() => [
        {
            label: "Change Status / Send Email",
            icon: <MarkEmailRead fontSize="small" />,
            onClick: (selectedRows: TRegistration[], { clearSelection }) =>
                openStatusDialog(selectedRows, clearSelection),
        },
        {
            label: "Export Selected (Excel)",
            icon: <TableChart fontSize="small" />,
            onClick: (selectedRows: any[]) => handleExportSelectedExcel(selectedRows),
        },
        {
            label: "Export Selected (CSV)",
            icon: <Download fontSize="small" />,
            onClick: (selectedRows: any[]) => handleExportSelectedCsv(selectedRows),
        },
    ], [handleExportSelectedExcel, handleExportSelectedCsv]);

    const exportOptions = useMemo(() => [
        {
            label: "Export All Matching (Excel)",
            onClick: handleExportFullTableExcel,
        },
        {
            label: "Export All Matching (CSV)",
            onClick: handleExportFullTableCsv,
        },
        {
            label: "Export Current Page (Excel)",
            onClick: handleExportCurrentPageExcel,
        },
        {
            label: "Export Current Page (CSV)",
            onClick: handleExportCurrentPageCsv,
        },
    ], [
        handleExportFullTableExcel,
        handleExportFullTableCsv,
        handleExportCurrentPageExcel,
        handleExportCurrentPageCsv,
    ]);

    const meta = registrationData?.data?.meta || {};
    const totalCount = meta?.total || 0;

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handleRowsPerPageChange = (rowsPerPage: number) => {
        setRowsPerPage(rowsPerPage);
        setCurrentPage(0);
    };

    const handleSearch = (term: string) => {
        setSearchTerm(term);
        setCurrentPage(0);
    };

    const handleSortChange = (columnId: string, direction: "asc" | "desc") => {
        setSortConfig({ column: columnId, direction });
        setCurrentPage(0);
    };

    const divisionCountMap = useMemo(() => {
        const map: Record<string, number> = {};
        divisions.forEach((div) => {
            map[div] = 0;
        });
        if (stats?.byDivision) {
            stats.byDivision.forEach((item) => {
                if (item.division) {
                    map[item.division] = item.count;
                }
            });
        }
        return map;
    }, [stats]);

    const tableTitle = useMemo(() => {
        const statusLabel = filters.status ? getStatusMeta(filters.status).label : "All";
        if (filters.status && filters.division) {
            return `${statusLabel} Registrations (${filters.division})`;
        }
        if (filters.division) {
            return `${filters.division} Division Registrations`;
        }
        if (filters.status) {
            return `${statusLabel} Registrations`;
        }
        return "All Registrations";
    }, [filters.status, filters.division]);

    const tableSubtitle = useMemo(() => {
        const countText = `${totalCount.toLocaleString()} registration${totalCount !== 1 ? 's' : ''} found`;
        const parts = [];
        if (filters.division) parts.push(`in ${filters.division}`);
        if (filters.status) parts.push(`with ${getStatusMeta(filters.status).label} status`);
        if (parts.length) {
            return `${countText} (${parts.join(", ")})`;
        }
        return countText;
    }, [totalCount, filters.division, filters.status]);

    const activeFilterMessage = useMemo(() => {
        const activeFilters = Object.entries(filters).filter(([, value]) => value);
        if (!activeFilters.length) return "";
        return activeFilters.map(([key, value]) => `${key}: ${value}`).join(", ");
    }, [filters]);

    if (isLoading) {
        return <Loading />;
    }

    return (
        <PageContainer title="Manage Registrations">
            <Box sx={{ maxWidth: "100%", minWidth: 0 }}>
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        alignItems={{ xs: "stretch", sm: "center" }}
                        justifyContent="space-between"
                        gap={1.5}
                        sx={{ mb: 2.5 }}
                    >
                        <Box>
                            <Typography sx={{ fontWeight: 700, fontSize: { xs: "1.2rem", sm: "1.4rem" }, color: "text.primary" }}>
                                Project Registrations
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Review submissions, update their round and notify applicants.
                            </Typography>
                        </Box>
                        <Button
                            variant="outlined"
                            startIcon={<History fontSize="small" />}
                            onClick={() => setActivityOpen(true)}
                            sx={{ alignSelf: { xs: "flex-start", sm: "center" }, flexShrink: 0 }}
                        >
                            Email activity
                        </Button>
                    </Stack>

                    <Box
                        sx={{
                            display: "grid",
                            gap: { xs: 1.25, sm: 2 },
                            gridTemplateColumns: {
                                xs: "repeat(2, minmax(0, 1fr))",
                                sm: "repeat(3, minmax(0, 1fr))",
                                xl: "repeat(6, minmax(0, 1fr))",
                            },
                            mb: 2.5,
                        }}
                    >
                        <StatCard
                            label="All Registrations"
                            count={stats?.total ?? totalCount}
                            color="#0F172A"
                            icon={<AssignmentInd fontSize="small" />}
                            active={!filters.status}
                            onClick={() => handleFilterChange("status", "")}
                        />
                        {stats?.byStatus?.map(({ status, label, count }) => {
                            const meta = getStatusMeta(status);
                            return (
                                <StatCard
                                    key={status}
                                    label={label}
                                    count={count}
                                    color={meta.hex}
                                    icon={statusIcons[status] ?? <Pending fontSize="small" />}
                                    active={filters.status === status}
                                    onClick={() => handleStatusQuickFilter(status)}
                                />
                            );
                        })}
                    </Box>

                    {/* Division Quick Filter Strip */}
                    <Box
                        sx={{
                            mb: 2.5,
                            p: { xs: 1.5, sm: 2 },
                            borderRadius: 1.5,
                            bgcolor: "background.paper",
                            border: "1px solid",
                            borderColor: filters.division ? alpha("#216740", 0.45) : "divider",
                            boxShadow: "0 1px 3px rgba(15,23,42,0.04)",
                            transition: "border-color 0.2s, box-shadow 0.2s",
                        }}
                    >
                        <Stack
                            direction={{ xs: "column", sm: "row" }}
                            alignItems={{ xs: "flex-start", sm: "center" }}
                            justifyContent="space-between"
                            gap={1}
                            sx={{ mb: 1.25 }}
                        >
                            <Stack direction="row" alignItems="center" spacing={1}>
                                <Box
                                    sx={{
                                        width: 28,
                                        height: 28,
                                        borderRadius: 1,
                                        bgcolor: alpha("#216740", 0.1),
                                        color: "#216740",
                                        display: "grid",
                                        placeItems: "center",
                                    }}
                                >
                                    <Place sx={{ fontSize: 18 }} />
                                </Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "text.primary" }}>
                                    Filter by Division
                                </Typography>
                                <Typography variant="caption" sx={{ color: "text.secondary", display: { xs: "none", sm: "inline" } }}>
                                    (Click to view submissions from any division)
                                </Typography>
                            </Stack>

                            {filters.division && (
                                <Button
                                    size="small"
                                    variant="text"
                                    color="inherit"
                                    onClick={() => handleFilterChange("division", "")}
                                    startIcon={<Clear fontSize="small" />}
                                    sx={{
                                        fontSize: "0.75rem",
                                        fontWeight: 600,
                                        color: "text.secondary",
                                        "&:hover": { color: "error.main" },
                                        py: 0.2,
                                        px: 1,
                                    }}
                                >
                                    Clear Division ({filters.division})
                                </Button>
                            )}
                        </Stack>

                        <Box
                            sx={{
                                display: "flex",
                                flexWrap: "wrap",
                                gap: 0.75,
                                alignItems: "center",
                            }}
                        >
                            <Chip
                                label={`All Divisions (${stats?.total ?? totalCount})`}
                                clickable
                                color={!filters.division ? "primary" : "default"}
                                variant={!filters.division ? "filled" : "outlined"}
                                onClick={() => handleFilterChange("division", "")}
                                sx={{
                                    fontWeight: 700,
                                    fontSize: "0.8rem",
                                    height: 32,
                                    borderRadius: "8px",
                                    ...(!filters.division && {
                                        bgcolor: "#216740",
                                        color: "#ffffff",
                                        "&:hover": { bgcolor: "#1a5233" },
                                    }),
                                }}
                            />
                            {divisions.map((div) => {
                                const count = divisionCountMap[div] ?? 0;
                                const isSelected = filters.division === div;
                                return (
                                    <Chip
                                        key={div}
                                        label={`${div} (${count})`}
                                        clickable
                                        color={isSelected ? "primary" : "default"}
                                        variant={isSelected ? "filled" : "outlined"}
                                        onClick={() => handleFilterChange("division", isSelected ? "" : div)}
                                        sx={{
                                            fontWeight: isSelected ? 700 : 500,
                                            fontSize: "0.8rem",
                                            height: 32,
                                            borderRadius: "8px",
                                            ...(isSelected && {
                                                bgcolor: "#216740",
                                                color: "#ffffff",
                                                "&:hover": { bgcolor: "#1a5233" },
                                            }),
                                            ...(!isSelected && {
                                                borderColor: alpha("#64748B", 0.3),
                                                bgcolor: "transparent",
                                                "&:hover": {
                                                    borderColor: "#216740",
                                                    bgcolor: alpha("#216740", 0.05),
                                                },
                                            }),
                                        }}
                                    />
                                );
                            })}
                        </Box>
                    </Box>

                    <BNPTable
                        title={tableTitle}
                        subtitle={tableSubtitle}
                        customToolbar={
                            <FormControl size="small" sx={{ minWidth: { xs: 140, sm: 190 } }}>
                                <InputLabel id="division-filter-label" sx={{ fontSize: "0.82rem" }}>
                                    Division
                                </InputLabel>
                                <Select
                                    labelId="division-filter-label"
                                    value={filters.division || "all"}
                                    label="Division"
                                    onChange={(e) =>
                                        handleFilterChange(
                                            "division",
                                            e.target.value === "all" ? "" : (e.target.value as string)
                                        )
                                    }
                                    sx={{
                                        height: 36,
                                        fontSize: "0.82rem",
                                        fontWeight: 500,
                                        borderRadius: 1,
                                        bgcolor: "background.paper",
                                    }}
                                >
                                    <MenuItem value="all" sx={{ fontSize: "0.82rem", fontWeight: 600 }}>
                                        All Divisions ({stats?.total ?? totalCount})
                                    </MenuItem>
                                    {divisions.map((div) => (
                                        <MenuItem key={div} value={div} sx={{ fontSize: "0.82rem" }}>
                                            <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", gap: 2 }}>
                                                <span>{div}</span>
                                                <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 600 }}>
                                                    {divisionCountMap[div] ?? 0}
                                                </Typography>
                                            </Box>
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        }
                        columns={columns}
                        data={tableData}
                        loading={isLoading}
                        rowActions={rowActions}
                        bulkActions={bulkActions}
                        exportOptions={exportOptions}
                        actionColumnWidth={164}
                        actionMenuLabel="Actions"
                        selectable={true}
                        searchable={true}
                        filterable={true}
                        sortable={true}
                        pagination={true}
                        page={currentPage}
                        rowsPerPage={rowsPerPage}
                        onPageChange={handlePageChange}
                        onRowsPerPageChange={handleRowsPerPageChange}
                        onRefresh={refetch}
                        onSearchChange={handleSearch}
                        onSortChange={handleSortChange}
                        onFilterChange={handleFilterChange}
                        onClearFilters={() => {
                            setFilters({});
                            setCurrentPage(0);
                        }}
                        rowCount={totalCount}
                        idField="id"
                        showRowNumbers={true}
                        rowNumberHeader="SL"
                        emptyStateMessage={
                            searchTerm
                                ? `No registrations found for "${searchTerm}"`
                                : activeFilterMessage
                                    ? `No registrations found for ${activeFilterMessage}`
                                    : "No registrations available. New registrations will appear here."
                        }
                        serverSideSorting={true}
                        stickyHeader={true}
                        striped={true}
                        hover={true}
                        dense={false}
                        height='auto'
                    />

                    {/* View Details Modal */}
                    {viewDialogOpen && (
                        <BNPModal
                            open={viewDialogOpen}
                            setOpen={setViewDialogOpen}
                            title="Registration Details"
                        >
                            <ViewDetailsContent
                                selectedRegistration={selectedRegistration}
                                handleDownload={handleDownload}
                                getFileNameFromUrl={getFileNameFromUrl}
                                setViewDialogOpen={setViewDialogOpen}
                                onEdit={handleEditRegistration}
                                onChangeStatus={(row) => openStatusDialog([row])}
                            />
                        </BNPModal>
                    )}

                    <StatusEmailDialog
                        open={statusDialog.open}
                        registrations={statusDialog.rows}
                        initialStatus={statusDialog.initialStatus}
                        onClose={() => setStatusDialog((prev) => ({ ...prev, open: false }))}
                        onCompleted={() => {
                            statusDialog.clearSelection?.();
                            refetch();
                        }}
                    />
                    <EmailActivityDialog open={activityOpen} onClose={() => setActivityOpen(false)} />
            </Box>
        </PageContainer>
    );
};

export default Registration;