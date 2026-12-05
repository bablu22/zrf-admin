export const REGISTRATION_STATUSES = [
    "pending",
    "approved",
    "divisional_selected",
    "final_selected",
    "rejected",
] as const;

export type TRegistrationStatus = (typeof REGISTRATION_STATUSES)[number];

export interface TStatusHistoryEntry {
    status: TRegistrationStatus;
    changedAt: string;
    changedBy?: string;
}

export interface TRegistration {
    _id: string;
    full_name: string;
    email: string;
    mobile_number: string;
    date_of_birth: string;
    gender: string;
    division: string;
    district: string;
    institution_name: string;
    institution_address: string;
    current_class_year: string;
    project_title: string;
    scientific_field: string;
    project_abstract: string;
    objectives: string;
    innovation_novelty: string;
    expected_impact: string;
    is_team_project: boolean;
    team_member_count: number;
    team_members?: Array<{
        name: string;
        contact: string;
    }>;
    mentor_name?: string;
    mentor_contact?: string;
    project_summary_pdf?: string;
    project_proposal?: string;
    photos_diagrams?: string[];
    video_link?: string;
    agree_rules: boolean;
    info_correct: boolean;
    project_original: boolean;
    status: TRegistrationStatus;
    status_history?: TStatusHistoryEntry[];
    createdAt: string;
    updatedAt: string;
    groupDivision: boolean;
}

export interface TStageEmailTemplate {
    subject: string;
    heading: string;
    message: string;
}

export interface TEmailContent extends TStageEmailTemplate {
    includeDetails?: boolean;
}

export interface TEmailTemplatesResponse {
    statuses: { value: TRegistrationStatus; label: string }[];
    templates: Record<TRegistrationStatus, TStageEmailTemplate>;
    placeholders: string[];
    maxBulk: number;
}

export interface TBulkActionResult {
    selected: number;
    statusUpdated: number;
    emailBatchId: string | null;
    emailsQueued: number;
}

export type TEmailLogStatus = "queued" | "sending" | "sent" | "failed";

export interface TEmailBatch {
    _id: string;
    stage?: TRegistrationStatus;
    subject: string;
    total: number;
    sent: number;
    failed: number;
    state: "processing" | "completed";
    createdBy?: { _id: string; name?: string; email?: string };
    createdAt: string;
    completedAt?: string;
}

export interface TEmailLog {
    _id: string;
    batch: string;
    registration: string;
    to: string;
    recipientName: string;
    subject: string;
    stage?: TRegistrationStatus;
    status: TEmailLogStatus;
    attempts: number;
    lastError?: string;
    sentAt?: string;
    createdAt: string;
}
