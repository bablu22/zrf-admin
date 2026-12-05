"use client";
import { useGetRegistrationEmailBatchesQuery } from "@/redux/api/registrationApi";
import { getStatusMeta } from "@/constant/registrationStatus";
import { ArrowBack, Close } from "@mui/icons-material";
import {
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    LinearProgress,
    List,
    ListItemButton,
    Pagination,
    Stack,
    Typography,
} from "@mui/material";
import { useState } from "react";
import EmailBatchProgress from "./EmailBatchProgress";

const EmailActivityDialog = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
    const [page, setPage] = useState(1);
    const [activeBatch, setActiveBatch] = useState<string | null>(null);
    const { data, isFetching } = useGetRegistrationEmailBatchesQuery(
        { page, limit: 10 },
        { skip: !open, pollingInterval: open && !activeBatch ? 5000 : 0 },
    );

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", pr: 1 }}>
                <Stack direction="row" alignItems="center" gap={1}>
                    {activeBatch && (
                        <IconButton size="small" onClick={() => setActiveBatch(null)}>
                            <ArrowBack />
                        </IconButton>
                    )}
                    Email activity
                </Stack>
                <IconButton onClick={onClose}>
                    <Close />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers>
                {activeBatch ? (
                    <EmailBatchProgress batchId={activeBatch} />
                ) : !data ? (
                    <Box display="flex" justifyContent="center" py={4}>
                        <CircularProgress />
                    </Box>
                ) : data.batches.length === 0 ? (
                    <Typography color="text.secondary" textAlign="center" py={4}>
                        No emails have been sent yet.
                    </Typography>
                ) : (
                    <>
                        <List disablePadding>
                            {data.batches.map((batch) => {
                                const done = batch.sent + batch.failed;
                                return (
                                    <ListItemButton
                                        key={batch._id}
                                        onClick={() => setActiveBatch(batch._id)}
                                        sx={{ borderRadius: 2, mb: 1, border: "1px solid", borderColor: "divider", display: "block" }}
                                    >
                                        <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} flexWrap="wrap">
                                            <Box minWidth={0}>
                                                <Typography variant="subtitle2" noWrap>
                                                    {batch.subject}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {new Date(batch.createdAt).toLocaleString()}
                                                    {batch.createdBy?.name ? ` · by ${batch.createdBy.name}` : ""}
                                                </Typography>
                                            </Box>
                                            <Stack direction="row" gap={0.75} alignItems="center">
                                                {batch.stage && (
                                                    <Chip size="small" color={getStatusMeta(batch.stage).color} label={getStatusMeta(batch.stage).label} />
                                                )}
                                                <Chip size="small" variant="outlined" label={`${batch.sent}/${batch.total} sent`} />
                                                {batch.failed > 0 && <Chip size="small" color="error" label={`${batch.failed} failed`} />}
                                                {batch.state === "processing" && <Chip size="small" color="info" label="Sending" />}
                                            </Stack>
                                        </Stack>
                                        {batch.state === "processing" && (
                                            <LinearProgress
                                                variant="determinate"
                                                value={batch.total ? (done / batch.total) * 100 : 0}
                                                sx={{ mt: 1, height: 6, borderRadius: 3 }}
                                            />
                                        )}
                                    </ListItemButton>
                                );
                            })}
                        </List>
                        {data.meta.totalPage > 1 && (
                            <Stack alignItems="center" mt={2}>
                                <Pagination
                                    count={data.meta.totalPage}
                                    page={page}
                                    onChange={(_, value) => setPage(value)}
                                    disabled={isFetching}
                                />
                            </Stack>
                        )}
                    </>
                )}
                {activeBatch && (
                    <Box mt={2} textAlign="right">
                        <Button onClick={() => setActiveBatch(null)}>Back to all</Button>
                    </Box>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default EmailActivityDialog;
