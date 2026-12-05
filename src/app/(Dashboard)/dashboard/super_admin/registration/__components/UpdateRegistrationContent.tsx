"use client";

import { divisions } from "@/constant";
import { TRegistration, TRegistrationStatus } from "@/types/registration";
import { getStatusMeta, registrationStatusOptions } from "@/constant/registrationStatus";
import {
  Add,
  Delete,
  Groups,
  Person,
  School,
  Science,
  Settings,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { useEffect, useState } from "react";

const EDIT_SECTIONS = [
  { label: "Participant", icon: Person },
  { label: "Institution", icon: School },
  { label: "Project", icon: Science },
  { label: "Team", icon: Groups },
  { label: "Status", icon: Settings },
] as const;

const SCIENTIFIC_FIELDS = [
  "Physics",
  "Chemistry",
  "Biology",
  "Mathematics",
  "Environmental Science",
  "Agriculture",
  "Robotics & AI",
  "Health Science",
  "Engineering & Innovation",
  "Others",
];

interface UpdateRegistrationContentProps {
  selectedRegistration: TRegistration | null;
  onUpdate: (updatedData: Partial<TRegistration>) => Promise<void>;
  isUpdating: boolean;
  onClose: () => void;
}

const UpdateRegistrationContent = ({
  selectedRegistration,
  onUpdate,
  isUpdating,
  onClose,
}: UpdateRegistrationContentProps) => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState(0);

  // Form state
  const [formData, setFormData] = useState({
    // Participant
    full_name: "",
    email: "",
    mobile_number: "",
    date_of_birth: "",
    gender: "Male",
    division: "",
    district: "",
    current_class_year: "",
    groupDivision: false,

    // Institution
    institution_name: "",
    institution_address: "",
    mentor_name: "",
    mentor_contact: "",

    // Project
    project_title: "",
    scientific_field: "Robotics & AI",
    project_abstract: "",
    objectives: "",
    innovation_novelty: "",
    expected_impact: "",
    video_link: "",

    // Team
    is_team_project: false,
    team_member_count: 1,
    team_members: [] as Array<{ name: string; contact: string }>,

    // Status & Selection
    status: "pending" as TRegistrationStatus,
  });

  useEffect(() => {
    if (selectedRegistration) {
      let dobFormatted = "";
      if (selectedRegistration.date_of_birth) {
        try {
          const d = new Date(selectedRegistration.date_of_birth);
          if (!isNaN(d.getTime())) {
            dobFormatted = d.toISOString().slice(0, 10);
          } else {
            dobFormatted = selectedRegistration.date_of_birth;
          }
        } catch {
          dobFormatted = selectedRegistration.date_of_birth;
        }
      }

      setFormData({
        full_name: selectedRegistration.full_name || "",
        email: selectedRegistration.email || "",
        mobile_number: selectedRegistration.mobile_number || "",
        date_of_birth: dobFormatted,
        gender: selectedRegistration.gender || "Male",
        division: selectedRegistration.division || "",
        district: selectedRegistration.district || "",
        current_class_year: selectedRegistration.current_class_year || "",
        groupDivision: !!selectedRegistration.groupDivision,

        institution_name: selectedRegistration.institution_name || "",
        institution_address: selectedRegistration.institution_address || "",
        mentor_name: selectedRegistration.mentor_name || "",
        mentor_contact: selectedRegistration.mentor_contact || "",

        project_title: selectedRegistration.project_title || "",
        scientific_field: selectedRegistration.scientific_field || "Others",
        project_abstract: selectedRegistration.project_abstract || "",
        objectives: selectedRegistration.objectives || "",
        innovation_novelty: selectedRegistration.innovation_novelty || "",
        expected_impact: selectedRegistration.expected_impact || "",
        video_link: selectedRegistration.video_link || "",

        is_team_project: !!selectedRegistration.is_team_project,
        team_member_count: selectedRegistration.team_member_count || 1,
        team_members: selectedRegistration.team_members
          ? selectedRegistration.team_members.map((m) => ({ ...m }))
          : [],

        status: selectedRegistration.status || "pending",
      });
    }
  }, [selectedRegistration]);

  if (!selectedRegistration) {
    return null;
  }

  const handleFieldChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddTeamMember = () => {
    setFormData((prev) => ({
      ...prev,
      team_members: [...prev.team_members, { name: "", contact: "" }],
      team_member_count: prev.team_members.length + 1,
    }));
  };

  const handleRemoveTeamMember = (index: number) => {
    setFormData((prev) => {
      const updated = prev.team_members.filter((_, idx) => idx !== index);
      return {
        ...prev,
        team_members: updated,
        team_member_count: Math.max(updated.length, 1),
      };
    });
  };

  const handleTeamMemberChange = (
    index: number,
    key: "name" | "contact",
    value: string,
  ) => {
    setFormData((prev) => {
      const updated = [...prev.team_members];
      updated[index] = { ...updated[index], [key]: value };
      return { ...prev, team_members: updated };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<TRegistration> = {
      full_name: formData.full_name,
      email: formData.email,
      mobile_number: formData.mobile_number,
      date_of_birth: formData.date_of_birth,
      gender: formData.gender,
      division: formData.division,
      district: formData.district,
      current_class_year: formData.current_class_year,
      groupDivision: formData.groupDivision,

      institution_name: formData.institution_name,
      institution_address: formData.institution_address,
      mentor_name: formData.mentor_name,
      mentor_contact: formData.mentor_contact,

      project_title: formData.project_title,
      scientific_field: formData.scientific_field,
      project_abstract: formData.project_abstract,
      objectives: formData.objectives,
      innovation_novelty: formData.innovation_novelty,
      expected_impact: formData.expected_impact,
      video_link: formData.video_link,

      is_team_project: formData.is_team_project,
      team_member_count: formData.is_team_project
        ? formData.team_members.length || formData.team_member_count
        : 1,
      team_members: formData.is_team_project ? formData.team_members : [],

      status: formData.status,
    };

    await onUpdate(payload);
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
      <Box
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          mb: 2.5,
          position: "sticky",
          top: 0,
          backgroundColor: theme.palette.background.paper,
          zIndex: 2,
          py: 1,
          display: "flex",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        {EDIT_SECTIONS.map((section, index) => {
          const Icon = section.icon;
          const selected = activeTab === index;
          return (
            <Button
              key={section.label}
              type="button"
              size="small"
              variant={selected ? "contained" : "outlined"}
              color={selected ? "primary" : "inherit"}
              startIcon={<Icon fontSize="small" />}
              onClick={() => setActiveTab(index)}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                borderRadius: "8px",
              }}
            >
              {section.label}
            </Button>
          );
        })}
      </Box>

      {/* TAB 0: Participant Information */}
      {activeTab === 0 && (
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              required
              size="small"
              label="Full Name"
              value={formData.full_name}
              onChange={(e) => handleFieldChange("full_name", e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              required
              size="small"
              type="email"
              label="Email"
              value={formData.email}
              onChange={(e) => handleFieldChange("email", e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              required
              size="small"
              label="Mobile Number"
              value={formData.mobile_number}
              onChange={(e) => handleFieldChange("mobile_number", e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              required
              size="small"
              type="date"
              label="Date of Birth"
              InputLabelProps={{ shrink: true }}
              value={formData.date_of_birth}
              onChange={(e) => handleFieldChange("date_of_birth", e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Gender</InputLabel>
              <Select
                value={formData.gender}
                label="Gender"
                onChange={(e) => handleFieldChange("gender", e.target.value)}
              >
                <MenuItem value="Male">Male</MenuItem>
                <MenuItem value="Female">Female</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Division</InputLabel>
              <Select
                value={formData.division}
                label="Division"
                onChange={(e) => handleFieldChange("division", e.target.value)}
              >
                {divisions.map((div) => (
                  <MenuItem key={div} value={div}>
                    {div}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              required
              size="small"
              label="District"
              value={formData.district}
              onChange={(e) => handleFieldChange("district", e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              required
              size="small"
              label="Current Class / Year"
              value={formData.current_class_year}
              onChange={(e) => handleFieldChange("current_class_year", e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.groupDivision}
                  onChange={(e) => handleFieldChange("groupDivision", e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2" fontWeight={500}>
                  Group Division (18 years or above)
                </Typography>
              }
            />
          </Grid>
        </Grid>
      )}

      {/* TAB 1: Institution & Mentor */}
      {activeTab === 1 && (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              size="small"
              label="Institution Name"
              value={formData.institution_name}
              onChange={(e) => handleFieldChange("institution_name", e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              size="small"
              multiline
              rows={2}
              label="Institution Address"
              value={formData.institution_address}
              onChange={(e) => handleFieldChange("institution_address", e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Mentor Name (Optional)"
              value={formData.mentor_name}
              onChange={(e) => handleFieldChange("mentor_name", e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Mentor Contact (Optional)"
              value={formData.mentor_contact}
              onChange={(e) => handleFieldChange("mentor_contact", e.target.value)}
            />
          </Grid>
        </Grid>
      )}

      {/* TAB 2: Project Information */}
      {activeTab === 2 && (
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              size="small"
              label="Project Title"
              value={formData.project_title}
              onChange={(e) => handleFieldChange("project_title", e.target.value)}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Scientific Field</InputLabel>
              <Select
                value={formData.scientific_field}
                label="Scientific Field"
                onChange={(e) => handleFieldChange("scientific_field", e.target.value)}
              >
                {SCIENTIFIC_FIELDS.map((field) => (
                  <MenuItem key={field} value={field}>
                    {field}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              size="small"
              label="Video Link (Optional)"
              value={formData.video_link}
              onChange={(e) => handleFieldChange("video_link", e.target.value)}
              placeholder="https://..."
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              multiline
              rows={3}
              size="small"
              label="Project Abstract"
              value={formData.project_abstract}
              onChange={(e) => handleFieldChange("project_abstract", e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              multiline
              rows={3}
              size="small"
              label="Objectives"
              value={formData.objectives}
              onChange={(e) => handleFieldChange("objectives", e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              multiline
              rows={2}
              size="small"
              label="Innovation / Novelty"
              value={formData.innovation_novelty}
              onChange={(e) => handleFieldChange("innovation_novelty", e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required
              multiline
              rows={2}
              size="small"
              label="Expected Impact"
              value={formData.expected_impact}
              onChange={(e) => handleFieldChange("expected_impact", e.target.value)}
            />
          </Grid>
        </Grid>
      )}

      {/* TAB 3: Team Information */}
      {activeTab === 3 && (
        <Box>
          <Box
            sx={{
              p: 2,
              mb: 2.5,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              backgroundColor: alpha(theme.palette.primary.main, 0.03),
            }}
          >
            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_team_project}
                  onChange={(e) => handleFieldChange("is_team_project", e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Typography variant="body1" fontWeight={600}>
                  This is a Team Project
                </Typography>
              }
            />
          </Box>

          {formData.is_team_project && (
            <Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 1.5,
                }}
              >
                <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
                  Team Members ({formData.team_members.length})
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Add />}
                  onClick={handleAddTeamMember}
                  sx={{ borderRadius: "8px" }}
                >
                  Add Member
                </Button>
              </Box>

              {formData.team_members.length === 0 ? (
                <Alert severity="info" sx={{ mb: 2 }}>
                  No team members added yet. Click &quot;Add Member&quot; to add member details.
                </Alert>
              ) : (
                formData.team_members.map((member, index) => (
                  <Paper
                    key={index}
                    variant="outlined"
                    sx={{
                      p: 2,
                      mb: 1.5,
                      borderRadius: 2,
                      display: "flex",
                      gap: 1.5,
                      alignItems: "center",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: "bold",
                        width: 24,
                        height: 24,
                        borderRadius: "50%",
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        color: "primary.main",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {index + 1}
                    </Typography>
                    <TextField
                      size="small"
                      placeholder="Member Name"
                      value={member.name}
                      onChange={(e) =>
                        handleTeamMemberChange(index, "name", e.target.value)
                      }
                      sx={{ flex: 1 }}
                    />
                    <TextField
                      size="small"
                      placeholder="Contact / Phone"
                      value={member.contact}
                      onChange={(e) =>
                        handleTeamMemberChange(index, "contact", e.target.value)
                      }
                      sx={{ flex: 1 }}
                    />
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleRemoveTeamMember(index)}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Paper>
                ))
              )}
            </Box>
          )}
        </Box>
      )}

      {/* TAB 4: Status & Selection */}
      {activeTab === 4 && (
        <Box>
          <Alert severity="info" sx={{ mb: 2.5 }}>
            Managing status for: <strong>{selectedRegistration.full_name}</strong>
            <br />
            Project: <em>{selectedRegistration.project_title}</em>
          </Alert>

          <FormControl fullWidth sx={{ mb: 2.5 }}>
            <InputLabel>Registration Status</InputLabel>
            <Select
              value={formData.status}
              label="Registration Status"
              onChange={(e) => handleFieldChange("status", e.target.value)}
            >
              {registrationStatusOptions.map((opt) => (
                <MenuItem key={opt.value} value={opt.value}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        bgcolor: getStatusMeta(opt.value).hex,
                      }}
                    />
                    {opt.label}
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {formData.status !== selectedRegistration.status &&
            (formData.status === "divisional_selected" || formData.status === "final_selected" ? (
              <Alert severity="warning" sx={{ mb: 2 }}>
                Saving here only changes the status to{" "}
                <strong>{getStatusMeta(formData.status).label}</strong>. No invitation email is sent,
                because it needs the venue, date and time. Use &quot;Change Status / Email&quot; from
                the registrations list to send the invitation.
              </Alert>
            ) : (
              <Alert severity="info" sx={{ mb: 2 }}>
                Saving will change the status to{" "}
                <strong>{getStatusMeta(formData.status).label}</strong> and email the participant the
                default {getStatusMeta(formData.status).label} template. To write a custom message, use
                &quot;Change Status / Email&quot; from the registrations list instead.
              </Alert>
            ))}
        </Box>
      )}

      <Divider sx={{ my: 3 }} />

      {/* Action Buttons */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box sx={{ display: "flex", gap: 1 }}>
          {activeTab > 0 && (
            <Button
              size="small"
              variant="text"
              onClick={() => setActiveTab((prev) => Math.max(0, prev - 1))}
            >
              Back
            </Button>
          )}
          {activeTab < 4 && (
            <Button
              size="small"
              variant="text"
              onClick={() => setActiveTab((prev) => Math.min(4, prev + 1))}
            >
              Next
            </Button>
          )}
        </Box>

        <Box sx={{ display: "flex", gap: 1.5 }}>
          <Button onClick={onClose} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isUpdating}
            sx={{
              px: 3,
              borderRadius: "8px",
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            }}
          >
            {isUpdating ? <CircularProgress size={22} color="inherit" /> : "Save Changes"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default UpdateRegistrationContent;
