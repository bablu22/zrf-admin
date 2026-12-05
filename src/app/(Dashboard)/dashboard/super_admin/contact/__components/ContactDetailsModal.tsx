import React from "react";
import {
    Modal,
    Box,
    Typography,
    Button,
    Divider,
    IconButton,
    Stack,
} from "@mui/material";
import { Close, Delete } from "@mui/icons-material";
import { formatDate } from "@/utils/formateDate";

const ContactDetailsModal = ({ open, onClose, contact, onDelete }: any) => {
    if (!contact) return null;



    return (
        <Modal open={open} onClose={onClose}>
            <Box
                sx={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    width: { xs: "90%", sm: "70%", md: "600px" },
                    maxWidth: "600px",
                    bgcolor: "background.paper",
                    borderRadius: 2,
                    boxShadow: 24,
                    p: 0,
                }}
            >
                {/* Header */}
                <Box
                    sx={{
                        bgcolor: "primary.main",
                        color: "white",
                        p: 2,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderTopLeftRadius: 8,
                        borderTopRightRadius: 8,
                    }}
                >
                    <Typography variant="h6" fontWeight="bold">
                        Contact Details
                    </Typography>
                    <IconButton onClick={onClose} sx={{ color: "white", p: 0.5 }}>
                        <Close />
                    </IconButton>
                </Box>

                {/* Content */}
                <Box sx={{ p: 3, maxHeight: "70vh", overflow: "auto" }}>
                    {/* Contact Info */}
                    <Stack spacing={2} mb={4}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Name
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                                {contact.name}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Email
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                                {contact.email}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Phone
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                                {contact.phone}
                            </Typography>
                        </Box>

                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Date
                            </Typography>
                            <Typography variant="body1" fontWeight="medium">
                                {formatDate(contact.createdAt)}
                            </Typography>
                        </Box>
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    {/* Subject */}
                    <Box mb={3}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            Subject
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{ p: 1.5, bgcolor: "grey.50", borderRadius: 1 }}
                        >
                            {contact.subject}
                        </Typography>
                    </Box>

                    {/* Message */}
                    <Box mb={4}>
                        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                            Message
                        </Typography>
                        <Typography
                            variant="body1"
                            sx={{
                                p: 2,
                                bgcolor: "grey.50",
                                borderRadius: 1,
                                whiteSpace: "pre-wrap",
                                minHeight: "150px",
                                maxHeight: "200px",
                                overflow: "auto",
                            }}
                        >
                            {contact.message}
                        </Typography>
                    </Box>
                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
                        <Button variant="outlined" onClick={onClose}>
                            Close
                        </Button>
                        {onDelete && (
                            <Button
                                variant="contained"
                                color="error"
                                startIcon={<Delete />}
                                onClick={() => {
                                    onClose();
                                    onDelete(contact._id);
                                }}
                            >
                                Delete
                            </Button>
                        )}
                    </Box>
                </Box>
            </Box>
        </Modal>
    );
};

export default ContactDetailsModal;
