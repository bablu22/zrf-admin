import { CheckCircle, Error } from "@mui/icons-material";
import {
    Avatar,
    Box,
    Chip,
    LinearProgress,
    Typography,
    alpha
} from "@mui/material";
import { format } from "date-fns";


export const StatusChip: React.FC<{ value: string; theme: any }> = ({ value, theme }) => {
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
};

// ProgressBar Component
export const ProgressBar: React.FC<{ value: number; theme: any }> = ({ value, theme }) => {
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
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                {percentage.toFixed(0)}%
            </Typography>
        </Box>
    );
};

// BooleanCell Component
export const BooleanCell: React.FC<{ value: boolean }> = ({ value }) => (
    <Box sx={{ display: "flex", justifyContent: "center" }}>
        {value ? (
            <CheckCircle color="success" fontSize="small" />
        ) : (
            <Error color="error" fontSize="small" />
        )}
    </Box>
);

// DateCell Component
export const DateCell: React.FC<{ value: any }> = ({ value }) => {
    try {
        return (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Typography variant="body2">
                    {format(new Date(value), "MMM dd, yyyy")}
                </Typography>
            </Box>
        );
    } catch {
        return value;
    }
};

// AvatarCell Component
export const AvatarCell: React.FC<{ value: string; row: any; theme: any }> = ({ value, row, theme }) => (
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

// DefaultCell Component
export const DefaultCell: React.FC<{ value: any }> = ({ value }) => (
    <Typography variant="body2" noWrap>
        {value}
    </Typography>
);