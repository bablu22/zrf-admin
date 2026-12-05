"use client";
import {
    useBulkRegistrationActionMutation,
    useGetRegistrationEmailTemplatesQuery,
    usePreviewRegistrationEmailMutation,
} from "@/redux/api/registrationApi";
import {
    getStatusMeta,
    registrationStatusOptions,
    UNFILLED_BLANK_PATTERN,
} from "@/constant/registrationStatus";
import {
    REGISTRATION_STATUSES,
    TBulkActionResult,
    TRegistration,
    TRegistrationStatus,
} from "@/types/registration";
import { ChevronLeft, ChevronRight, Close, Email, RestartAlt, Send, Visibility } from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    FormControlLabel,
    Grid,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Stack,
    Switch,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import EmailBatchProgress from "./EmailBatchProgress";

type Props = {
    open: boolean;
    onClose: () => void;
    registrations: TRegistration[];
    initialStatus?: TRegistrationStatus;
    onCompleted?: () => void;
};

const MAX_NAMES_SHOWN = 8;

const StatusEmailDialog = ({ open, onClose, registrations, initialStatus, onCompleted }: Props) => {
    const { data: templateData, isLoading: templatesLoading } = useGetRegistrationEmailTemplatesQuery(
        undefined,
        { skip: !open },
    );
    const [bulkAction, { isLoading: isSubmitting }] = useBulkRegistrationActionMutation();
    const [previewEmail, { isLoading: isPreviewing }] = usePreviewRegistrationEmailMutation();

    const [updateStatus, setUpdateStatus] = useState(true);
    const [sendEmail, setSendEmail] = useState(true);
    const [templateStage, setTemplateStage] = useState<TRegistrationStatus>(initialStatus ?? "approved");
    const [subject, setSubject] = useState("");
    const [heading, setHeading] = useState("");
    const [message, setMessage] = useState("");
    const [includeDetails, setIncludeDetails] = useState(true);
    const [edited, setEdited] = useState(false);
    const [previewHtml, setPreviewHtml] = useState<string | null>(null);
    const [previewSubject, setPreviewSubject] = useState("");
    const [previewIndex, setPreviewIndex] = useState(0);
    const [result, setResult] = useState<TBulkActionResult | null>(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const messageRef = useRef<HTMLTextAreaElement | null>(null);

    const count = registrations.length;
    const selectedStatus = updateStatus ? templateStage : undefined;

    const loadTemplate = (stage: TRegistrationStatus) => {
        const template = templateData?.templates[stage];
        if (!template) return;
        setTemplateStage(stage);
        setSubject(template.subject);
        setHeading(template.heading);
        setMessage(template.message);
        setEdited(false);
        setPreviewHtml(null);
    };

    useEffect(() => {
        if (!open) return;
        setUpdateStatus(true);
        setSendEmail(true);
        setIncludeDetails(true);
        setResult(null);
        setConfirmOpen(false);
        setPreviewHtml(null);
        setPreviewIndex(0);
        if (templateData) {
            loadTemplate(initialStatus ?? templateStage);
        } else {
            setEdited(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, templateData]);

    const handleStageChange = (next: TRegistrationStatus) => {
        if (edited) {
            setTemplateStage(next);
            setPreviewHtml(null);
        } else {
            loadTemplate(next);
        }
    };

    const statusBreakdown = useMemo(() => {
        const counts = new Map<string, number>();
        registrations.forEach((r) => counts.set(r.status, (counts.get(r.status) ?? 0) + 1));
        return REGISTRATION_STATUSES.filter((s) => counts.has(s)).map((s) => ({ status: s, count: counts.get(s)! }));
    }, [registrations]);

    const alreadyInStatus = selectedStatus ? registrations.filter((r) => r.status === selectedStatus).length : 0;
    const missingEmail = registrations.filter((r) => !r.email).length;
    const overLimit = templateData ? count > templateData.maxBulk : false;
    const contentValid = subject.trim() && heading.trim() && message.trim();
    const unfilledBlanks = Array.from(
        new Set(`${subject}\n${heading}\n${message}`.match(UNFILLED_BLANK_PATTERN) ?? []),
    );
    const canSubmit =
        count > 0 &&
        !overLimit &&
        (selectedStatus || sendEmail) &&
        (!sendEmail || (contentValid && unfilledBlanks.length === 0)) &&
        !isSubmitting;

    const markEdited = <T,>(setter: (v: T) => void) => (value: T) => {
        setter(value);
        setEdited(true);
        setPreviewHtml(null);
    };

    const insertPlaceholder = (key: string) => {
        const token = `{{${key}}}`;
        const el = messageRef.current;
        if (!el) {
            markEdited(setMessage)(message + token);
            return;
        }
        const start = el.selectionStart ?? message.length;
        const end = el.selectionEnd ?? message.length;
        const next = message.slice(0, start) + token + message.slice(end);
        markEdited(setMessage)(next);
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(start + token.length, start + token.length);
        });
    };

    const handlePreview = async (index = previewIndex) => {
        try {
            const res = await previewEmail({
                stage: selectedStatus ?? templateStage,
                subject,
                heading,
                message,
                includeDetails,
                registrationId: registrations[index]?._id,
            }).unwrap();
            setPreviewHtml(res.html);
            setPreviewSubject(res.subject);
            setPreviewIndex(index);
        } catch (err: any) {
            toast.error(err?.message || "Failed to generate preview");
        }
    };

    const handleSubmit = async () => {
        setConfirmOpen(false);
        try {
            const res = await bulkAction({
                ids: registrations.map((r) => r._id),
                status: selectedStatus,
                email: sendEmail ? { send: true, subject, heading, message, includeDetails } : undefined,
            }).unwrap();
            setResult(res);
            const parts: string[] = [];
            if (selectedStatus) parts.push(`${res.statusUpdated} status updated`);
            if (res.emailsQueued) parts.push(`${res.emailsQueued} emails queued`);
            toast.success(parts.join(", ") || "Done");
            onCompleted?.();
            if (!res.emailBatchId) onClose();
        } catch (err: any) {
            toast.error(err?.message || err?.data?.message || "Failed to apply changes");
        }
    };

    const recipientNames = registrations.slice(0, MAX_NAMES_SHOWN);

    return (
        <Dialog open={open} onClose={isSubmitting ? undefined : onClose} maxWidth="lg" fullWidth>
            <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1 }}>
                <Stack direction="row" alignItems="center" gap={1}>
                    <Email color="primary" />
                    <span>
                        {result ? "Sending emails" : "Update status & notify"} ({count} registration{count !== 1 ? "s" : ""})
                    </span>
                </Stack>
                <IconButton onClick={onClose} disabled={isSubmitting}>
                    <Close />
                </IconButton>
            </DialogTitle>

            <DialogContent dividers>
                {result?.emailBatchId ? (
                    <EmailBatchProgress batchId={result.emailBatchId} />
                ) : templatesLoading ? (
                    <Box display="flex" justifyContent="center" py={6}>
                        <CircularProgress />
                    </Box>
                ) : (
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={previewHtml ? 6 : 12}>
                            <Box mb={2}>
                                <Typography variant="subtitle2" gutterBottom>
                                    Recipients
                                </Typography>
                                <Stack direction="row" flexWrap="wrap" gap={0.75} mb={1}>
                                    {recipientNames.map((r) => (
                                        <Chip key={r._id} size="small" label={r.full_name} variant="outlined" />
                                    ))}
                                    {count > MAX_NAMES_SHOWN && <Chip size="small" label={`+${count - MAX_NAMES_SHOWN} more`} />}
                                </Stack>
                                <Stack direction="row" flexWrap="wrap" gap={0.75} alignItems="center">
                                    <Typography variant="caption" color="text.secondary">
                                        Current status:
                                    </Typography>
                                    {statusBreakdown.map(({ status: s, count: c }) => (
                                        <Chip key={s} size="small" color={getStatusMeta(s).color} label={`${getStatusMeta(s).label}: ${c}`} />
                                    ))}
                                </Stack>
                            </Box>

                            {overLimit && (
                                <Alert severity="error" sx={{ mb: 2 }}>
                                    You can update at most {templateData?.maxBulk} registrations at once. Deselect some and try again.
                                </Alert>
                            )}

                            <FormControl fullWidth size="small" sx={{ mb: 1 }}>
                                <InputLabel>Stage</InputLabel>
                                <Select
                                    label="Stage"
                                    value={templateStage}
                                    onChange={(e) => handleStageChange(e.target.value as TRegistrationStatus)}
                                >
                                    {registrationStatusOptions.map((opt) => (
                                        <MenuItem key={opt.value} value={opt.value}>
                                            <Chip size="small" color={getStatusMeta(opt.value).color} label={opt.label} sx={{ cursor: "pointer" }} />
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControlLabel
                                control={<Switch checked={updateStatus} onChange={(e) => setUpdateStatus(e.target.checked)} />}
                                label={
                                    <Typography fontWeight={600}>
                                        Also update status to {getStatusMeta(templateStage).label}
                                    </Typography>
                                }
                            />
                            {!updateStatus && (
                                <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                                    Status stays unchanged; only the email is sent.
                                </Typography>
                            )}
                            {selectedStatus && alreadyInStatus > 0 && (
                                <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                                    {alreadyInStatus} already {getStatusMeta(selectedStatus).label}; their status stays the same
                                    {sendEmail ? " but they will still receive this email." : "."}
                                </Typography>
                            )}

                            <Divider sx={{ my: 2 }} />

                            <FormControlLabel
                                control={<Switch checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} />}
                                label={<Typography fontWeight={600}>Send email to selected participants</Typography>}
                            />
                            {missingEmail > 0 && sendEmail && (
                                <Alert severity="warning" sx={{ my: 1 }}>
                                    {missingEmail} registration(s) have no email address and will be skipped.
                                </Alert>
                            )}

                            {sendEmail && (
                                <Box mt={1}>
                                    {edited && (
                                        <Stack direction="row" gap={1} alignItems="center" mb={2} flexWrap="wrap">
                                            <Button
                                                size="small"
                                                variant="text"
                                                startIcon={<RestartAlt />}
                                                onClick={() => loadTemplate(templateStage)}
                                            >
                                                Reset to default {getStatusMeta(templateStage).label} template
                                            </Button>
                                        </Stack>
                                    )}

                                    {unfilledBlanks.length > 0 && (
                                        <Alert severity="warning" sx={{ mb: 2 }}>
                                            Fill in {unfilledBlanks.map((b) => `"${b}"`).join(", ")} with the real
                                            details before sending. The same text goes to every selected participant.
                                        </Alert>
                                    )}
                                    <TextField
                                        label="Email subject"
                                        size="small"
                                        fullWidth
                                        value={subject}
                                        onChange={(e) => markEdited(setSubject)(e.target.value)}
                                        sx={{ mb: 2 }}
                                        inputProps={{ maxLength: 200 }}
                                        error={!subject.trim()}
                                    />
                                    <TextField
                                        label="Heading (shown at the top of the email)"
                                        size="small"
                                        fullWidth
                                        value={heading}
                                        onChange={(e) => markEdited(setHeading)(e.target.value)}
                                        sx={{ mb: 2 }}
                                        inputProps={{ maxLength: 200 }}
                                        error={!heading.trim()}
                                    />
                                    <TextField
                                        label="Message"
                                        fullWidth
                                        multiline
                                        minRows={8}
                                        maxRows={18}
                                        value={message}
                                        inputRef={messageRef}
                                        onChange={(e) => markEdited(setMessage)(e.target.value)}
                                        inputProps={{ maxLength: 10000 }}
                                        error={!message.trim()}
                                        helperText="Plain text. Leave a blank line between paragraphs. Placeholders are replaced for each participant."
                                    />
                                    <Stack direction="row" flexWrap="wrap" gap={0.75} mt={1} alignItems="center">
                                        <Typography variant="caption" color="text.secondary">
                                            Insert:
                                        </Typography>
                                        {templateData?.placeholders.map((key) => (
                                            <Tooltip key={key} title={`Insert {{${key}}} at the cursor`}>
                                                <Chip size="small" variant="outlined" label={`{{${key}}}`} onClick={() => insertPlaceholder(key)} />
                                            </Tooltip>
                                        ))}
                                    </Stack>
                                    <FormControlLabel
                                        sx={{ mt: 1 }}
                                        control={
                                            <Switch
                                                size="small"
                                                checked={includeDetails}
                                                onChange={(e) => markEdited(setIncludeDetails)(e.target.checked)}
                                            />
                                        }
                                        label={<Typography variant="body2">Include registration details card</Typography>}
                                    />
                                </Box>
                            )}
                        </Grid>

                        {previewHtml && (
                            <Grid item xs={12} md={6}>
                                <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1}>
                                    <Box minWidth={0}>
                                        <Typography variant="subtitle2" noWrap>
                                            Preview for {registrations[previewIndex]?.full_name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" noWrap display="block">
                                            Subject: {previewSubject}
                                        </Typography>
                                    </Box>
                                    <Stack direction="row">
                                        <IconButton
                                            size="small"
                                            disabled={previewIndex === 0 || isPreviewing}
                                            onClick={() => handlePreview(previewIndex - 1)}
                                        >
                                            <ChevronLeft />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            disabled={previewIndex >= count - 1 || isPreviewing}
                                            onClick={() => handlePreview(previewIndex + 1)}
                                        >
                                            <ChevronRight />
                                        </IconButton>
                                        <IconButton size="small" onClick={() => setPreviewHtml(null)}>
                                            <Close fontSize="small" />
                                        </IconButton>
                                    </Stack>
                                </Stack>
                                <Box
                                    component="iframe"
                                    title="Email preview"
                                    srcDoc={previewHtml}
                                    sandbox=""
                                    sx={{ width: "100%", height: 620, border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: "#f4f6f8" }}
                                />
                            </Grid>
                        )}
                    </Grid>
                )}
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 2 }}>
                {result ? (
                    <Button variant="contained" onClick={onClose}>
                        Close
                    </Button>
                ) : (
                    <>
                        {sendEmail && (
                            <Button
                                startIcon={isPreviewing ? <CircularProgress size={16} /> : <Visibility />}
                                onClick={() => handlePreview()}
                                disabled={!contentValid || isPreviewing}
                                sx={{ mr: "auto" }}
                            >
                                Preview email
                            </Button>
                        )}
                        <Button variant="outlined" onClick={onClose} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : <Send />}
                            disabled={!canSubmit}
                            onClick={() => setConfirmOpen(true)}
                        >
                            {selectedStatus && sendEmail
                                ? `Update & send ${count - missingEmail} email(s)`
                                : selectedStatus
                                    ? `Update ${count} status`
                                    : `Send ${count - missingEmail} email(s)`}
                        </Button>
                    </>
                )}
            </DialogActions>

            <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Please confirm</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" component="div">
                        This will{" "}
                        {selectedStatus && (
                            <>
                                change the status of <b>{count}</b> registration(s) to{" "}
                                <b>{getStatusMeta(selectedStatus).label}</b>
                            </>
                        )}
                        {selectedStatus && sendEmail && " and "}
                        {sendEmail && (
                            <>
                                send <b>{count - missingEmail}</b> email(s)
                            </>
                        )}
                        .
                    </Typography>
                    {sendEmail && (
                        <Alert severity="warning" sx={{ mt: 2 }}>
                            Emails cannot be unsent.
                        </Alert>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                    <Button variant="contained" color="success" onClick={handleSubmit} autoFocus>
                        Yes, proceed
                    </Button>
                </DialogActions>
            </Dialog>
        </Dialog>
    );
};

export default StatusEmailDialog;
