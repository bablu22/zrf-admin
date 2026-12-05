import { TRegistration } from "@/types/registration";
import {
    exportSingleRegistrationToExcel,
    exportSingleRegistrationToPdf,
} from "@/utils/registrationExport";
import {
    Box,
    Typography,
    Alert,
    Grid,
    Divider,
    Button,
    Link,
    Card,
    CardMedia,
    Stack,
    CircularProgress
} from "@mui/material";
import { PictureAsPdf, Download, TableChart, Edit, MarkEmailRead } from "@mui/icons-material";
import { toast } from "sonner";
import { getStatusMeta } from "@/constant/registrationStatus";
import RegistrationEmailHistory from "./RegistrationEmailHistory";

interface ViewDetailsContentProps {
    selectedRegistration: TRegistration | null;
    handleDownload: (fileUrl: string, fileName: string) => Promise<void>;
    getFileNameFromUrl: (url: string) => string;
    setViewDialogOpen: (open: boolean) => void;
    onEdit?: (row: TRegistration) => void;
    onChangeStatus?: (row: TRegistration) => void;
}

const ViewDetailsContent = ({
    selectedRegistration,
    handleDownload,
    getFileNameFromUrl,
    setViewDialogOpen,
    onEdit,
    onChangeStatus
}: ViewDetailsContentProps) => {
    if (!selectedRegistration) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ mt: 2 }}>
            {/* Status Alert */}
            <Alert
                severity={
                    selectedRegistration.status === 'rejected' ? 'error' :
                        selectedRegistration.status === 'pending' ? 'warning' : 'success'
                }
                sx={{ mb: 3 }}
                action={
                    onChangeStatus && (
                        <Button
                            color="inherit"
                            size="small"
                            startIcon={<MarkEmailRead />}
                            onClick={() => onChangeStatus(selectedRegistration)}
                        >
                            Change status / email
                        </Button>
                    )
                }
            >
                Current Status: <strong>{getStatusMeta(selectedRegistration.status).label}</strong>
            </Alert>

            {/* Participant Information */}
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                Participant Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Full Name</Typography>
                    <Typography variant="body1" fontWeight={500}>{selectedRegistration.full_name}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Email</Typography>
                    <Typography variant="body1">{selectedRegistration.email}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Mobile Number</Typography>
                    <Typography variant="body1">{selectedRegistration.mobile_number}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Date of Birth</Typography>
                    <Typography variant="body1">{new Date(selectedRegistration.date_of_birth).toLocaleDateString()}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Gender</Typography>
                    <Typography variant="body1">{selectedRegistration.gender}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Division</Typography>
                    <Typography variant="body1">{selectedRegistration.division}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Group Division (18+)</Typography>
                    <Typography variant="body1">
                        {selectedRegistration.groupDivision === true ? '✅ Yes (18 years or above)' : '❌ No'}
                    </Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">District</Typography>
                    <Typography variant="body1">{selectedRegistration.district}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Current Class/Year</Typography>
                    <Typography variant="body1">{selectedRegistration.current_class_year}</Typography>
                </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Institution Information */}
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                Institution Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Institution Name</Typography>
                    <Typography variant="body1">{selectedRegistration.institution_name}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Institution Address</Typography>
                    <Typography variant="body1">{selectedRegistration.institution_address}</Typography>
                </Grid>
                {selectedRegistration.mentor_name && (
                    <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Mentor Name</Typography>
                        <Typography variant="body1">{selectedRegistration.mentor_name}</Typography>
                    </Grid>
                )}
                {selectedRegistration.mentor_contact && (
                    <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">Mentor Contact</Typography>
                        <Typography variant="body1">{selectedRegistration.mentor_contact}</Typography>
                    </Grid>
                )}
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Project Information */}
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                Project Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Project Title</Typography>
                    <Typography variant="body1" fontWeight={500}>{selectedRegistration.project_title}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Scientific Field</Typography>
                    <Typography variant="body1">{selectedRegistration.scientific_field}</Typography>
                </Grid>
                <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Project Abstract</Typography>
                    <Typography variant="body1">{selectedRegistration.project_abstract}</Typography>
                </Grid>
                <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Objectives</Typography>
                    <Typography variant="body1">{selectedRegistration.objectives}</Typography>
                </Grid>
                <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Innovation/Novelty</Typography>
                    <Typography variant="body1">{selectedRegistration.innovation_novelty}</Typography>
                </Grid>
                <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">Expected Impact</Typography>
                    <Typography variant="body1">{selectedRegistration.expected_impact}</Typography>
                </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Team Information */}
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                Team Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Project Type</Typography>
                    <Typography variant="body1">
                        {selectedRegistration.is_team_project ? "Team Project" : "Individual Project"}
                    </Typography>
                </Grid>
                {selectedRegistration.is_team_project && (
                    <>
                        <Grid item xs={12} sm={6}>
                            <Typography variant="body2" color="text.secondary">Team Member Count</Typography>
                            <Typography variant="body1">{selectedRegistration.team_member_count}</Typography>
                        </Grid>
                        {selectedRegistration.team_members && selectedRegistration.team_members.length > 0 && (
                            <Grid item xs={12}>
                                <Typography variant="body2" color="text.secondary">Team Members</Typography>
                                {selectedRegistration.team_members.map((member, index) => (
                                    <Box key={index} sx={{ ml: 2, mt: 1 }}>
                                        <Typography variant="body2">• {member.name} - {member.contact}</Typography>
                                    </Box>
                                ))}
                            </Grid>
                        )}
                    </>
                )}
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Files Section */}
            <Typography variant="h6" gutterBottom color="primary" fontWeight="bold">
                Project Files
            </Typography>
            <Grid container spacing={3} sx={{ mb: 3 }}>
                {/* Project Summary PDF */}
                {selectedRegistration.project_summary_pdf && (
                    <Grid item xs={12} md={6}>
                        <Card variant="outlined" sx={{ p: 2 }}>
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <PictureAsPdf sx={{ fontSize: 40, color: '#f44336' }} />
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="body2" fontWeight="bold">
                                        Project Summary PDF
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {getFileNameFromUrl(selectedRegistration.project_summary_pdf)}
                                    </Typography>
                                </Box>
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<Download />}
                                    onClick={() => handleDownload(
                                        selectedRegistration.project_summary_pdf!,
                                        `project_summary_${selectedRegistration.full_name}.pdf`
                                    )}
                                >
                                    Download
                                </Button>
                            </Stack>
                        </Card>
                    </Grid>
                )}

                {/* Project Proposal PDF */}
                {selectedRegistration.project_proposal && (
                    <Grid item xs={12} md={6}>
                        <Card variant="outlined" sx={{ p: 2 }}>
                            <Stack direction="row" alignItems="center" spacing={2}>
                                <PictureAsPdf sx={{ fontSize: 40, color: '#f44336' }} />
                                <Box sx={{ flex: 1 }}>
                                    <Typography variant="body2" fontWeight="bold">
                                        Project Proposal PDF
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {getFileNameFromUrl(selectedRegistration.project_proposal)}
                                    </Typography>
                                </Box>
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<Download />}
                                    onClick={() => handleDownload(
                                        selectedRegistration.project_proposal!,
                                        `project_proposal_${selectedRegistration.full_name}.pdf`
                                    )}
                                >
                                    Download
                                </Button>
                            </Stack>
                        </Card>
                    </Grid>
                )}

                {/* Video Link */}
                {selectedRegistration.video_link && (
                    <Grid item xs={12}>
                        <Card variant="outlined" sx={{ p: 2 }}>
                            <Typography variant="body2" fontWeight="bold" gutterBottom>
                                Project Video
                            </Typography>
                            <Link
                                href={selectedRegistration.video_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                            >
                                Watch Video
                            </Link>
                        </Card>
                    </Grid>
                )}

                {/* Photos/Diagrams */}
                {selectedRegistration.photos_diagrams && selectedRegistration.photos_diagrams.length > 0 && (
                    <Grid item xs={12}>
                        <Typography variant="body2" fontWeight="bold" gutterBottom>
                            Photos & Diagrams ({selectedRegistration.photos_diagrams.length})
                        </Typography>
                        <Grid container spacing={2}>
                            {selectedRegistration.photos_diagrams.map((photo, index) => (
                                <Grid item xs={12} sm={6} md={4} key={index}>
                                    <Card variant="outlined">
                                        <CardMedia
                                            component="img"
                                            height="200"
                                            image={photo}
                                            alt={`Diagram ${index + 1}`}
                                            sx={{ objectFit: 'cover' }}
                                        />
                                        <Card sx={{ p: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Typography variant="caption" color="text.secondary">
                                                Image {index + 1}
                                            </Typography>
                                            <Button
                                                size="small"
                                                startIcon={<Download />}
                                                onClick={() => handleDownload(photo, `image_${index + 1}_${selectedRegistration.full_name}.jpg`)}
                                            >
                                                Download
                                            </Button>
                                        </Card>
                                    </Card>
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>
                )}
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Submission Info */}
            <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Submitted Date</Typography>
                    <Typography variant="body1">{new Date(selectedRegistration.createdAt).toLocaleString()}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">Last Updated</Typography>
                    <Typography variant="body1">{new Date(selectedRegistration.updatedAt).toLocaleString()}</Typography>
                </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />
            <RegistrationEmailHistory registration={selectedRegistration} />

            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {onEdit && (
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<Edit />}
                            onClick={() => {
                                onEdit(selectedRegistration);
                            }}
                        >
                            Edit Registration
                        </Button>
                    )}
                    <Button
                        variant="outlined"
                        startIcon={<TableChart />}
                        onClick={() => {
                            exportSingleRegistrationToExcel(selectedRegistration);
                            toast.success("Registration exported to Excel");
                        }}
                    >
                        Export Excel
                    </Button>
                    <Button
                        variant="outlined"
                        startIcon={<PictureAsPdf />}
                        onClick={async () => {
                            try {
                                await exportSingleRegistrationToPdf(selectedRegistration);
                                toast.success("Registration exported to PDF");
                            } catch (error: any) {
                                toast.error(error?.message || "Failed to export PDF");
                            }
                        }}
                    >
                        Export PDF
                    </Button>
                </Stack>
                <Button onClick={() => setViewDialogOpen(false)} variant="outlined" color="inherit">
                    Close
                </Button>
            </Box>
        </Box>
    );
};

export default ViewDetailsContent;