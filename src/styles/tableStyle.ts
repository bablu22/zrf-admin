import {
  alpha,
  Box,
  Button,
  Card,
  IconButton,
  styled,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";

// Row colors are opaque so sticky cells (which inherit them) never show content scrolling underneath.
export const tableRowColors = {
  base: "#FFFFFF",
  striped: "#FAFBFC",
  hover: "#F3F8F5",
  selected: "#EAF4EE",
  selectedHover: "#E0EEE5",
  head: "#F8FAFC",
};

export const StyledTableHead = styled(TableHead)(({ theme }) => ({
  "& .MuiTableCell-head": {
    backgroundColor: tableRowColors.head,
    color: theme.palette.text.secondary,
    borderBottom: `1px solid ${theme.palette.divider}`,
    borderRight: `1px solid ${theme.palette.divider}`,
    fontWeight: 600,
    fontSize: "0.72rem",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    paddingTop: 12,
    paddingBottom: 12,
    whiteSpace: "nowrap",
  },
  "& .MuiTableCell-head:last-child": {
    borderRight: "none",
  },
}));

export const StyledTableRow = styled(TableRow)(({ theme }) => ({
  backgroundColor: tableRowColors.base,
  "&.striped-row": {
    backgroundColor: tableRowColors.striped,
  },
  "& > td": {
    backgroundColor: "inherit",
    borderBottom: `1px solid ${theme.palette.divider}`,
    borderRight: `1px solid ${theme.palette.divider}`,
  },
  "& > td:last-child": {
    borderRight: "none",
  },
  "&:last-child > td": {
    borderBottom: `1px solid ${theme.palette.divider}`,
  },
  "&.MuiTableRow-hover": {
    transition: "background-color 0.15s ease",
    "&:hover": {
      backgroundColor: tableRowColors.hover,
    },
  },
  "&.Mui-selected, &.Mui-selected.striped-row": {
    backgroundColor: tableRowColors.selected,
    "&:hover": {
      backgroundColor: tableRowColors.selectedHover,
    },
  },
}));

export const GradientCard = styled(Card)(({ theme }) => ({
  background: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
}));

export const SearchField = styled(TextField)(({ theme }) => ({
  "& .MuiOutlinedInput-root": {
    borderRadius: 8,
    backgroundColor: theme.palette.background.paper,
    fontSize: "0.875rem",
    transition: "box-shadow 0.15s ease",
    "&.Mui-focused": {
      boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
    },
  },
}));

export const ActionButton = styled(IconButton)(({ theme }) => ({
  width: 32,
  height: 32,
  borderRadius: 8,
  color: theme.palette.text.secondary,
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
  transition: "all 0.15s ease",
  "& svg": { fontSize: 18 },
  "&:hover": {
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
    borderColor: alpha(theme.palette.primary.main, 0.4),
    color: theme.palette.primary.main,
  },
}));

export const FormContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4),
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(3),
}));

export const FormSection = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(2),
}));
export const UploadButton = styled(Button)(({ theme }) => ({
  fontSize: "14px",
  color: "#FFFFFF",
  padding: "10px 20px",
  backgroundColor: "#1976d2",
  "&:hover": {
    backgroundColor: "#115293",
  },
}));
