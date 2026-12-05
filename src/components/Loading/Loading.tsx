import { ShellContentSkeleton } from "./ShellSkeleton";

// Rendered inside the dashboard content area, which already provides page padding.
const Loader = ({ stats = false, rows = 8 }: { stats?: boolean; rows?: number }) => (
    <ShellContentSkeleton stats={stats} rows={rows} padded={false} />
);

export default Loader;
