export interface Shift {
  id: string;
  role: "Manager" | "Bartender" | "Server" | "Host";
  date: string;
  dayOfWeek: string;
  dayNum: string;
  month: string;
  postedBy: string;
  marketplaceState: "neutral" | "open" | "short_staffed" | "eager";
}

export const ROLE_COLORS: Record<string, string> = {
  Manager: "#ef4444",
  Bartender: "#a855f7",
  Server: "#1e90ff",
  Host: "#f59e0b",
};

export const MOCK_USER = {
  name: "Jordan Rivera",
  role: "Server",
  avatar: "JR",
  scheduledStatus: "Neutral",
  unscheduledStatus: "Open to picking up",
  overrideAvailability: false,
};
