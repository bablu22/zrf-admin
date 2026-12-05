"use client";
import {
    useGetRegistrationEmailBatchQuery,
    useRetryFailedRegistrationEmailsMutation,
} from "@/redux/api/registrationApi";
import { getStatusMeta } from "@/constant/registrationStatus";
import { TEmailLogStatus } from "@/types/registration";
import { Replay } from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    LinearProgress,
    List,
    ListItem,
    ListItemText,
    Stack,
    Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const logStatusColor: Record<TEmailLogStatus, "default" | "info" | "success" | "error"> = {
    queued: "default",
    sending: "info",
    sent: "success",
    failed: "error",
};

const EmailBatchProgress = ({ batchId }: { batchId: string }) => {
    const [polling, setPolling] = useState(true);
    const { data, isLoading } = useGetRegistrationEmailBatchQuery(batchId, {
        pollingInterval: polling ? 2000 : 0,
    });
    const [retryFailed, { isLoading: isRetrying }] = useRetryFailedRegistrationEmailsMutation();

    useEffect(() => {
        if (data?.batch) setPolling(data.batch.state !== "completed");
    }, [data?.batch]);

    if (isLoading || !data) {
        return (
            <Box display="flex" justifyContent="center" py={3}>
                <CircularProgress size={28} />
            </Box>
        );
    }

    const { batch, logs } = data;
    const done = batch.sent + batch.failed;
    const progress = batch.total ? Math.round((done / batch.total) * 100) : 100;
    const failedLogs = logs.filter((log) => log.status === "failed");
    const pendingLogs = logs.filter((log) => log.status === "queued" || log.status === "sending");
    const retryingLogs = pendingLogs.filter((log) => log.lastError);

    const handleRetry = async () => {
        try {
            const res = await retryFailed(batchId).unwrap();
            toast.success(`${res.requeued} email(s) queued again`);
            setPolling(true);
        } catch (err: any) {
            toast.error(err?.message || "Failed to retry emails");
        }
    };

    return (
        <Box>
            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1} flexWrap="wrap" gap={1}>
                <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                        {batch.subject}
                    </Typography>
                    {batch.stage && (
                        <Typography variant="caption" color="text.secondary">
                            Stage: {getStatusMeta(batch.stage).label}
                        </Typography>
                    )}
                </Box>
                <Stack direction="row" gap={1}>
                    <Chip size="small" color="success" label={`Sent ${batch.sent}`} />
                    <Chip size="small" color="error" variant={batch.failed ? "filled" : "outlined"} label={`Failed ${batch.failed}`} />
                    <Chip size="small" label={`Pending ${Math.max(batch.total - done, 0)}`} />
                </Stack>
            </Stack>

            <LinearProgress
                variant="determinate"
                value={progress}
                color={batch.failed ? "warning" : "success"}
                sx={{ height: 8, borderRadius: 4, mb: 1 }}
            />
            <Typography variant="caption" color="text.secondary">
                {batch.state === "completed"
                    ? `Finished: ${batch.sent} of ${batch.total} delivered to the mail server`
                    : `Sending in the background... ${done} of ${batch.total}. You can close this window; sending will continue.`}
            </Typography>

            {retryingLogs.length > 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                    {retryingLogs.length} email(s) hit a temporary error and will be retried automatically.
                </Alert>
            )}

            {failedLogs.length > 0 && (
                <Box mt={2}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle2" color="error">
                            Failed after 3 attempts ({failedLogs.length})
                        </Typography>
                        <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={isRetrying ? <CircularProgress size={14} /> : <Replay />}
                            disabled={isRetrying}
                            onClick={handleRetry}
                        >
                            Retry failed
                        </Button>
                    </Stack>
                    <List dense sx={{ maxHeight: 220, overflow: "auto" }}>
                        {failedLogs.map((log) => (
                            <ListItem key={log._id} disableGutters>
                                <ListItemText
                                    primary={`${log.recipientName} <${log.to}>`}
                                    secondary={log.lastError}
                                    secondaryTypographyProps={{ color: "error", noWrap: true }}
                                />
                                <Chip size="small" color={logStatusColor[log.status]} label={log.status} />
                            </ListItem>
                        ))}
                    </List>
                </Box>
            )}
        </Box>
    );
};

export default EmailBatchProgress;
