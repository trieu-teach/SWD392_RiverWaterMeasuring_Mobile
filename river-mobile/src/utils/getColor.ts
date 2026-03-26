export const WATER_COLORS = {
  LOW: "#1677ff",
  NORMAL: "#52c41a",
  CAUTION: "#fadb14",
  DANGER: "#fa8c16",
  CRITICAL: "#f5222d",
} as const;

type WaterStatus = keyof typeof WATER_COLORS;

const STATUS_MAP: Record<string, WaterStatus> = {
  LOW: "LOW",
  NORMAL: "NORMAL",
  CAUTION: "CAUTION",
  WARNING: "CAUTION",
  DANGER: "DANGER",
  CRITICAL: "CRITICAL",
};

export const getColor = (
  status?: string | null,
  level?: number | null
): string => {
  const raw = String(status || "").toUpperCase().trim();
  const mapped = STATUS_MAP[raw];

  if (mapped) return WATER_COLORS[mapped];

  if (typeof level === "number") {
    if (level < 1.5) return WATER_COLORS.LOW;
    if (level < 2.5) return WATER_COLORS.NORMAL;
    if (level < 3.5) return WATER_COLORS.CAUTION;
    if (level < 4.0) return WATER_COLORS.DANGER;
    return WATER_COLORS.CRITICAL;
  }

  return "#999";
};