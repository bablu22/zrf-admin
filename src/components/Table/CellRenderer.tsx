import { Column } from "@/types/table";
import { BooleanCell, StatusChip, DateCell, AvatarCell, ProgressBar, DefaultCell } from "./CellRenderers";

interface CellRendererProps {
    column: Column;
    row: any;
    theme: any;
}

export const CellRenderer: React.FC<CellRendererProps> = ({ column, row, theme }) => {
    const value = row[column.id];

    if (column.render) {
        return column.render(row);
    }

    if (column.format) {
        return column.format(value);
    }

    switch (column.type) {
        case "boolean":
            return <BooleanCell value={value} />;

        case "status":
            return <StatusChip value={value} theme={theme} />;

        case "date":
            return <DateCell value={value} />;

        case "avatar":
            return <AvatarCell value={value} row={row} theme={theme} />;

        case "progress":
            return <ProgressBar value={Number(value) || 0} theme={theme} />;

        default:
            return <DefaultCell value={value} />;
    }
};