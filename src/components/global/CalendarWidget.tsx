import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, isSameMonth } from "date-fns";
import { LiquidGlassCard } from '../../../components/uilayouts/liquid-glass';

interface CalendarWidgetProps {
  compact?: boolean;
}

export default function CalendarWidget({ compact }: CalendarWidgetProps) {
  const today = new Date();

  if (compact) {
    return (
      <LiquidGlassCard
        draggable={false}
        blurIntensity="xl"
        borderRadius="20px"
        className="bg-white/70 dark:bg-black/50 shadow-sm"
        style={{
          padding: "16px",
          userSelect: "none",
          width: "100%",
          height: "100%",
          fontFamily: "var(--font-system)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxSizing: "border-box"
        }}
      >
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
          <div 
            className="text-[#FF3B30] uppercase font-bold tracking-wide" 
            style={{ fontSize: 13, marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
          >
            {format(today, "EEEE")}
          </div>
          <div 
            className="text-[#1d1d1f] dark:text-white font-light tracking-tight leading-none" 
            style={{ fontSize: 56, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "clip" }}
          >
            {format(today, "d")}
          </div>
        </div>
        
        <div 
          className="text-[#86868b] dark:text-gray-400 font-normal" 
          style={{ fontSize: 14, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
        >
          No events today
        </div>
      </LiquidGlassCard>
    );
  }

  // Desktop full grid view
  const start = startOfWeek(startOfMonth(today));
  const end = endOfWeek(endOfMonth(today));
  const days = eachDayOfInterval({ start, end });
  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <LiquidGlassCard
      draggable={false}
      blurIntensity="xl"
      borderRadius="18px"
      style={{
        padding: "18px 20px",
        userSelect: "none",
        width: 200,
        height: "100%",
        fontFamily: "var(--font-system)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box"
      }}
    >
      {/* Month header — red, uppercase, SF style */}
      <div style={{ marginBottom: 8 }}>
        <span style={{
          fontSize: 11,
          fontWeight: 700,
          color: "#FF3B30",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          display: "block",
        }}>
          {format(today, "MMMM")}
        </span>
      </div>

      {/* Day of week labels */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: 3 }}>
        {dayLabels.map((d, i) => (
          <div key={i} style={{
            textAlign: "center",
            fontSize: 9,
            fontWeight: 600,
            color: "rgba(255,255,255,0.32)",
            paddingBottom: 3,
          }}>
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2 }}>
        {days.map((day) => {
          const isToday = isSameDay(day, today);
          const inMonth = isSameMonth(day, today);
          const size = 22;
          return (
            <div key={day.toISOString()} style={{
              textAlign: "center",
              fontSize: 10,
              fontWeight: isToday ? 700 : inMonth ? 400 : 300,
              color: isToday ? "white" : inMonth ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.20)",
              background: isToday ? "#FF3B30" : "transparent",
              borderRadius: "50%",
              width: size,
              height: size,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto",
              transition: "background 0.15s ease",
            }}>
              {format(day, "d")}
            </div>
          );
        })}
      </div>
    </LiquidGlassCard>
  );
}
