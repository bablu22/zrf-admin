import React from "react";

const Bar = ({
  w,
  h = 12,
  r,
  dark,
  className = "",
  style,
}: {
  w: number | string;
  h?: number;
  r?: number;
  dark?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) => (
  <span
    className={`sk ${dark ? "sk-dark" : ""} ${className}`}
    style={{ width: w, height: h, borderRadius: r, flexShrink: 0, ...style }}
  />
);

const NAV_WIDTHS = ["72%", "84%", "58%", "66%", "90%", "52%", "48%", "62%", "56%", "80%", "70%", "60%"];

export const ShellContentSkeleton = ({
  rows = 8,
  stats = false,
  padded = true,
}: {
  rows?: number;
  stats?: boolean;
  padded?: boolean;
}) => (
  <div className={padded ? "sk-content" : undefined} aria-hidden>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, marginBottom: stats ? 0 : 20 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Bar w={220} h={22} />
        <Bar w={300} h={12} className="sk-hide-xs" />
      </div>
      <Bar w={130} h={36} r={8} />
    </div>

    {stats && (
    <div className="sk-stats">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="sk-card sk-stat">
          <Bar w={40} h={40} r={10} />
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
            <Bar w="45%" h={18} />
            <Bar w="70%" h={10} />
          </div>
        </div>
      ))}
    </div>
    )}

    <div className="sk-card" style={{ overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "16px 20px", flexWrap: "wrap" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <Bar w={160} h={16} />
          <Bar w={110} h={10} />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Bar w={240} h={36} r={8} className="sk-hide-xs" />
          <Bar w={90} h={36} r={8} />
          <Bar w={90} h={36} r={8} />
        </div>
      </div>
      <div className="sk-row" style={{ background: "#f8fafc" }}>
        <Bar w={16} h={16} r={4} />
        <Bar w="18%" h={10} />
        <Bar w="22%" h={10} />
        <Bar w="16%" h={10} className="sk-hide-xs" />
        <Bar w="10%" h={10} className="sk-hide-xs" />
        <Bar w="10%" h={10} style={{ marginLeft: "auto" }} />
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="sk-row">
          <Bar w={16} h={16} r={4} />
          <div style={{ display: "flex", alignItems: "center", gap: 10, width: "22%", minWidth: 140 }}>
            <Bar w={34} h={34} r={17} />
            <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
              <Bar w="80%" h={11} />
              <Bar w="60%" h={9} />
            </div>
          </div>
          <Bar w="22%" h={11} className="sk-hide-xs" />
          <Bar w="16%" h={11} className="sk-hide-xs" />
          <Bar w={80} h={22} r={11} />
          <div style={{ display: "flex", gap: 6, marginLeft: "auto" }}>
            <Bar w={30} h={30} r={8} />
            <Bar w={30} h={30} r={8} />
            <Bar w={30} h={30} r={8} className="sk-hide-xs" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const ShellSkeleton = ({ stats = false }: { stats?: boolean }) => (
  <div className="sk-shell" aria-busy="true" aria-label="Loading dashboard">
    <aside className="sk-aside">
      <div className="sk-aside-brand">
        <Bar w={44} h={44} r={12} dark />
        <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
          <Bar w="75%" h={12} dark />
          <Bar w="50%" h={9} dark />
        </div>
      </div>
      {NAV_WIDTHS.map((w, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 10px" }}>
          <Bar w={20} h={20} r={6} dark />
          <Bar w={w} h={11} dark />
        </div>
      ))}
      <Bar w="100%" h={38} r={8} dark style={{ marginTop: "auto" }} />
    </aside>

    <div className="sk-main">
      <header className="sk-header">
        <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
          <Bar w={150} h={16} />
          <Bar w={120} h={9} className="sk-hide-xs" />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Bar w={34} h={34} r={17} />
          <div className="sk-hide-xs" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <Bar w={80} h={10} />
            <Bar w={56} h={8} />
          </div>
        </div>
      </header>
      <ShellContentSkeleton stats={stats} />
    </div>
  </div>
);

export default ShellSkeleton;
