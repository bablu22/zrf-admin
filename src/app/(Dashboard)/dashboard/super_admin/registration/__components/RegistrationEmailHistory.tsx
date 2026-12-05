"use client";
import {
    useGetRegistrationEmailHistoryQuery,
    useLazyGetRegistrationEmailLogQuery,
} from "@/redux/api/registrationApi";
import { getStatusMeta } from "@/constant/registrationStatus";
import { TEmailLogStatus, TRegistration } from "@/types/registration";
import { Close, Visibility } from "@mui/icons-material";
import {
    Box,
    Chip,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";
import { useState } from "react";

const logStatusColor: Record<TEmailLogStatus, "default" | "info" | "success" | "error"> = {
    queued: "default",
    sending: "info",
    sent: "success",
    failed: "error",
};

const RegistrationEmailHistory = ({ registration }: { registration: TRegistration }) => {
    const { data: logs, isLoading } = useGetRegistrationEmailHistoryQuery(registration._id);
    const [fetchLog, { data: logDetail, isFetching }] = useLazyGetRegistrationEmailLogQuery();
    const [viewOpen, setViewOpen] = useState(false);

    const history = [...(registration.status_history ?? [])].reverse();

    return (
        <Box>
            {history.length > 0 && (
                <>
                    <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                        Status Timeline
                    </Typography>
                    <Stack gap={1} mb={3}>
                        {history.map((entry, i) => (
                            <Stack key={`${entry.status}-${entry.changedAt}-${i}`} direction="row" alignItems="center" gap={1.5}>
                                <Chip size="small" color={getStatusMeta(entry.status).color} label={getStatusMeta(entry.status).label} />
                                <Typography variant="body2" color="text.secondary">
                                    {new Date(entry.changedAt).toLocaleString()}
                                </Typography>
                            </Stack>
                        ))}
                    </Stack>
                </>
            )}

            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                Emails Sent
            </Typography>
            {isLoading ? (
                <CircularProgress size={24} />
            ) : !logs?.length ? (
                <Typography variant="body2" color="text.secondary">
                    No status emails have been sent to this participant yet.
                </Typography>
            ) : (
                <Stack gap={1}>
                    {logs.map((log) => (
                        <Stack
                            key={log._id}
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            gap={1}
                            sx={{ p: 1.5, border: "1px solid", borderColor: "divider", borderRadius: 2 }}
                        >
                            <Box minWidth={0}>
                                <Typography variant="body2" fontWeight={600} noWrap>
                                    {log.subject}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {new Date(log.sentAt ?? log.createdAt).toLocaleString()}
                                    {log.status === "failed" && log.lastError ? ` · ${log.lastError}` : ""}
                                </Typography>
                            </Box>
                            <Stack direction="row" alignItems="center" gap={1}>
                                {log.stage && <Chip size="small" variant="outlined" label={getStatusMeta(log.stage).label} />}
                                <Chip size="small" color={logStatusColor[log.status]} label={log.status} />
                                <Tooltip title="View email">
                                    <IconButton
                                        size="small"
                                        onClick={() => {
                                            fetchLog(log._id);
                                            setViewOpen(true);
                                        }}
                                    >
                                        <Visibility fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            </Stack>
                        </Stack>
                    ))}
                </Stack>
            )}

            <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pr: 1 }}>
                    <Typography variant="subtitle1" noWrap>
                        {logDetail?.subject ?? "Email"}
                    </Typography>
                    <IconButton onClick={() => setViewOpen(false)}>
                        <Close />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers>
                    {isFetching || !logDetail ? (
                        <Box display="flex" justifyContent="center" py={4}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <Box
                            component="iframe"
                            title="Sent email"
                            srcDoc={logDetail.html}
                            sandbox=""
                            sx={{ width: "100%", height: 640, border: 0 }}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </Box>
    );
};

export default RegistrationEmailHistory;
