import {
    Box,
    Button,
    Tooltip,
    Typography,
    IconButton,
    InputAdornment,
    alpha,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
} from "@mui/material";
import {
    Add,
    FilterList,
    ViewColumn,
    Refresh,
    FileDownload,
    Print,
    Search,
    Clear,
    TableChart,
    PictureAsPdf,
    KeyboardArrowDown,
} from "@mui/icons-material";
import { SearchField, ActionButton } from "@/styles/tableStyle";
import { useState } from "react";

interface ToolbarSectionProps {
    title?: string;
    subtitle?: string;
    customToolbar?: React.ReactNode;
    searchable: boolean;
    filterable: boolean;
    serverSideSorting: boolean;
    searchTerm: string;
    onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClearSearch: () => void;
    filters: Record<string, string>;
    setFilterAnchor: (el: HTMLElement | null) => void;
    setColumnMenuAnchor: (el: HTMLElement | null) => void;
    onAdd?: () => void;
    onRefresh?: () => void;
    onExport?: () => void;
    onPrint?: () => void;
    exportOptions?: { label: string; onClick: () => void }[];
    theme: any;
}

const ResponsiveLabel = ({ children }: { children: React.ReactNode }) => (
    <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
        {children}
    </Box>
);

const toolbarButtonSx = {
    height: 36,
    minWidth: { xs: 36, sm: 0 },
    px: { xs: 1, sm: 1.5 },
    whiteSpace: "nowrap",
    "& .MuiButton-startIcon": { mr: { xs: 0, sm: 0.75 }, ml: { xs: 0, sm: -0.25 } },
    "& .MuiButton-endIcon": { display: { xs: "none", sm: "inherit" }, ml: 0.25 },
};

export const ToolbarSection: React.FC<ToolbarSectionProps> = ({
    title,
    subtitle,
    customToolbar,
    searchable,
    filterable,
    searchTerm,
    onSearchChange,
    onClearSearch,
    filters,
    setFilterAnchor,
    setColumnMenuAnchor,
    onAdd,
    onRefresh,
    onExport,
    onPrint,
    exportOptions,
    theme
}) => {
    const [exportAnchor, setExportAnchor] = useState<null | HTMLElement>(null);
    const activeFilterCount = Object.keys(filters).filter((key) => filters[key]).length;

    return (
        <Box
            sx={{
                px: { xs: 2, sm: 2.5 },
                py: 2,
                borderBottom: `1px solid ${theme.palette.divider}`,
                display: "flex",
                flexDirection: { xs: "column", lg: "row" },
                gap: 2,
                alignItems: { xs: "stretch", lg: "center" },
                justifyContent: "space-between",
            }}
        >
            {(title || customToolbar) && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, minWidth: 0 }}>
                    {title && (
                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                sx={{ fontWeight: 700, fontSize: { xs: "1rem", sm: "1.0625rem" }, color: "text.primary" }}
                                noWrap
                            >
                                {title}
                            </Typography>
                            {subtitle && (
                                <Typography variant="caption" color="text.secondary" component="p" sx={{ mt: 0.25 }}>
                                    {subtitle}
                                </Typography>
                            )}
                        </Box>
                    )}
                    {customToolbar}
                </Box>
            )}

            <Box
                sx={{
                    display: "flex",
                    gap: 1,
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: { xs: "flex-start", lg: "flex-end" },
                    width: { xs: "100%", lg: "auto" },
                }}
            >
                {searchable && (
                    <SearchField
                        size="small"
                        placeholder="Search records..."
                        value={searchTerm}
                        onChange={onSearchChange}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search fontSize="small" sx={{ color: "text.secondary" }} />
                                </InputAdornment>
                            ),
                            endAdornment: searchTerm && (
                                <InputAdornment position="end">
                                    <IconButton size="small" onClick={onClearSearch} edge="end" aria-label="Clear search">
                                        <Clear fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                        sx={{
                            flex: { xs: "1 1 100%", sm: "1 1 240px", lg: "0 1 280px" },
                            minWidth: 0,
                            "& .MuiOutlinedInput-root": { height: 36 },
                        }}
                    />
                )}

                {filterable && (
                    <Tooltip title="Filters">
                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<FilterList fontSize="small" />}
                            onClick={(e) => setFilterAnchor(e.currentTarget)}
                            sx={{
                                ...toolbarButtonSx,
                                ...(activeFilterCount > 0 && {
                                    borderColor: alpha(theme.palette.primary.main, 0.5),
                                    color: "primary.main",
                                    bgcolor: alpha(theme.palette.primary.main, 0.06),
                                }),
                            }}
                        >
                            <ResponsiveLabel>Filters</ResponsiveLabel>
                            {activeFilterCount > 0 && (
                                <Box
                                    component="span"
                                    sx={{
                                        ml: 0.75,
                                        minWidth: 18,
                                        height: 18,
                                        px: 0.5,
                                        borderRadius: 9,
                                        fontSize: "0.7rem",
                                        lineHeight: "18px",
                                        bgcolor: "primary.main",
                                        color: "#fff",
                                    }}
                                >
                                    {activeFilterCount}
                                </Box>
                            )}
                        </Button>
                    </Tooltip>
                )}

                <Tooltip title="Show / hide columns">
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ViewColumn fontSize="small" />}
                        onClick={(e) => setColumnMenuAnchor(e.currentTarget)}
                        sx={toolbarButtonSx}
                    >
                        <ResponsiveLabel>Columns</ResponsiveLabel>
                    </Button>
                </Tooltip>

                {exportOptions && exportOptions.length > 0 && (
                    <>
                        <Tooltip title="Export options">
                            <Button
                                size="small"
                                variant="outlined"
                                startIcon={<FileDownload fontSize="small" />}
                                endIcon={<KeyboardArrowDown fontSize="small" />}
                                onClick={(e) => setExportAnchor(e.currentTarget)}
                                sx={toolbarButtonSx}
                            >
                                <ResponsiveLabel>Export</ResponsiveLabel>
                            </Button>
                        </Tooltip>
                        {Boolean(exportAnchor) && (
                            <Menu
                                anchorEl={exportAnchor}
                                open={true}
                                onClose={() => setExportAnchor(null)}
                                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                                transformOrigin={{ vertical: "top", horizontal: "right" }}
                                PaperProps={{
                                    sx: {
                                        borderRadius: "12px",
                                        mt: 0.75,
                                        minWidth: 230,
                                    },
                                }}
                            >
                                {exportOptions.map((option) => (
                                    <MenuItem
                                        key={option.label}
                                        onClick={() => {
                                            setExportAnchor(null);
                                            option.onClick();
                                        }}
                                        sx={{ borderRadius: "8px", mx: 0.75, my: 0.25 }}
                                    >
                                        <ListItemIcon>
                                            {option.label.toLowerCase().includes("pdf") ? (
                                                <PictureAsPdf fontSize="small" color="error" />
                                            ) : (
                                                <TableChart fontSize="small" color="success" />
                                            )}
                                        </ListItemIcon>
                                        <ListItemText primaryTypographyProps={{ fontSize: "0.8125rem" }}>
                                            {option.label}
                                        </ListItemText>
                                    </MenuItem>
                                ))}
                            </Menu>
                        )}
                    </>
                )}

                {onExport && !exportOptions?.length && (
                    <Tooltip title="Export">
                        <span>
                            <ActionButton size="small" onClick={onExport} aria-label="Export" sx={{ width: 36, height: 36 }}>
                                <FileDownload />
                            </ActionButton>
                        </span>
                    </Tooltip>
                )}

                {onPrint && (
                    <Tooltip title="Print">
                        <span>
                            <ActionButton size="small" onClick={onPrint} aria-label="Print" sx={{ width: 36, height: 36 }}>
                                <Print />
                            </ActionButton>
                        </span>
                    </Tooltip>
                )}

                {onRefresh && (
                    <Tooltip title="Refresh">
                        <span>
                            <ActionButton size="small" onClick={onRefresh} aria-label="Refresh" sx={{ width: 36, height: 36 }}>
                                <Refresh />
                            </ActionButton>
                        </span>
                    </Tooltip>
                )}

                {onAdd && (
                    <Button
                        size="small"
                        variant="contained"
                        startIcon={<Add fontSize="small" />}
                        onClick={onAdd}
                        sx={toolbarButtonSx}
                    >
                        <ResponsiveLabel>Add New</ResponsiveLabel>
                    </Button>
                )}
            </Box>
        </Box>
    );
};
