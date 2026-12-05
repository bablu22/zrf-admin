import { REGISTRATION_STATUSES, TRegistrationStatus } from "@/types/registration";

type ChipColor = "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning";

export const registrationStatusMeta: Record<
    TRegistrationStatus,
    { label: string; color: ChipColor; hex: string }
> = {
    pending: { label: "Pending", color: "warning", hex: "#F57F17" },
    approved: { label: "Approved", color: "success", hex: "#2E7D32" },
    divisional_selected: { label: "Divisional Round", color: "primary", hex: "#1565C0" },
    final_selected: { label: "Final Round", color: "secondary", hex: "#6A1B9A" },
    rejected: { label: "Rejected", color: "error", hex: "#C62828" },
};

export const getStatusMeta = (status?: string) =>
    registrationStatusMeta[status as TRegistrationStatus] ?? {
        label: status || "Unknown",
        color: "default" as ChipColor,
        hex: "#757575",
    };

// Template blanks like "[Insert Venue]" that must be filled before sending.
export const UNFILLED_BLANK_PATTERN = /\[Insert [^\]]+\]/gi;

export const registrationStatusOptions = REGISTRATION_STATUSES.map((value) => ({
    value,
    label: registrationStatusMeta[value].label,
}));
