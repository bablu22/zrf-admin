import { Paper, Box, Typography, Button, alpha } from "@mui/material";
import { CheckCircle, Close } from "@mui/icons-material";
import { Zoom } from "@mui/material";
import { BulkAction } from "@/types/table";

interface BulkActionsSectionProps {
    selectedRows: string[];
    selectedData: any[];
    bulkActions: BulkAction[];
    handleBulkAction: (action: BulkAction) => void;
    onClearSelection: () => void;
    theme: any;
}

export const BulkActionsSection: React.FC<BulkActionsSectionProps> = ({
    selectedRows,
    selectedData,
    bulkActions,
    handleBulkAction,
    onClearSelection,
    theme
}) => (
    <Zoom in={selectedRows.length > 0}>
        <Paper sx={{
            px: { xs: 1.5, sm: 2 },
            py: 1.25,
            mx: { xs: 1.5, sm: 2 },
            my: 1.5,
            borderRadius: "10px",
            background: alpha(theme.palette.primary.main, 0.06),
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
        }} elevation={0}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                <CheckCircle color="primary" fontSize="small" />
                <Typography variant="body2" fontWeight={600} color="text.primary">
                    {selectedRows.length} item{selectedRows.length > 1 ? "s" : ""} selected
                </Typography>
                <Button size="small" variant="text" startIcon={<Close fontSize="small" />} onClick={onClearSelection}>
                    Clear
                </Button>
            </Box>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                {bulkActions.map((action, index) => (
                    <Button
                        key={index}
                        size="small"
                        variant="outlined"
                        startIcon={action.icon}
                        onClick={() => handleBulkAction(action)}
                        disabled={action.disabled && action.disabled(selectedData)}
                        sx={{
                            borderRadius: "8px",
                            borderColor: alpha(theme.palette.primary.main, 0.3),
                            color: "text.primary",
                            "&:hover": {
                                borderColor: theme.palette.primary.main,
                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            },
                        }}
                    >
                        {action.label}
                    </Button>
                ))}
            </Box>
        </Paper>
    </Zoom>
);
