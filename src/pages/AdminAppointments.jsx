import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  IconButton,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  Alert,
} from "@mui/material";

import CheckIcon from "@mui/icons-material/Check";      // approve / confirm
import DoneAllIcon from "@mui/icons-material/DoneAll";  // mark completed
import CloseIcon from "@mui/icons-material/Close";      // reject (cancel)
import EditIcon from "@mui/icons-material/Edit";        // reschedule
import RefreshIcon from "@mui/icons-material/Refresh";  // reload

import { useAuth } from "../context/AuthContext";
import { colors, fonts } from "../context/globals";
import AddAppointmentTypeDialog from "../components/AddAppointmentTypeDialog";
import WeeklyScheduleEditor from "../components/WeeklyScheduleEditor";
import SpecialDaysEditor from "../components/SpecialDaysEditor";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

function formatDateTime(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "-";
  return d.toLocaleString();
}

export default function AdminAppointments() {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // Reschedule dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editDate, setEditDate] = useState("");
  const [editTime, setEditTime] = useState("");

  // Admin management dialogs
  const [openAddTypeDialog, setOpenAddTypeDialog] = useState(false);
  const [openScheduleEditor, setOpenScheduleEditor] = useState(false);
  const [openSpecialDaysEditor, setOpenSpecialDaysEditor] = useState(false);

  // Guard: only admins can see this page
  if (!user?.admin) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5">
          You do not have permission to view this page.
        </Typography>
      </Box>
    );
  }

  // =========================
  // Load appointments
  // =========================
  async function loadAppointments() {
    setLoading(true);
    try {
      // includeUsers=true -> BL + DL will populate userId
      const token = localStorage.getItem('token');
      const res = await fetch(
        `${API_BASE}/api/appointments?includeUsers=true`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      const json = await res.json();
      setAppointments(json.data || []);
    } catch (err) {
      console.error("Failed to load appointments", err);
      setSnackbar({
        open: true,
        message: "Failed to load appointments",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAppointments();
  }, []);

  // =========================
  // Helpers
  // =========================
  function statusColor(status) {
    switch (status) {
      case "confirmed":
        return "success";
      case "completed":
        return "primary";
      case "canceled":
        return "error";
      case "scheduled":
      default:
        return "default";
    }
  }

  function userDisplay(app) {
    const u = app.userId;
    if (!u) return "-";
    return u.name || u.fullName || u.email || u.username || u._id || "-";
  }

  // =========================
  // Status updates
  // =========================
  async function updateStatus(id, newStatus, successMsg) {
    console.log(`Updating status for ${id} to ${newStatus}`);
    try {
      const token = localStorage.getItem('token');
      console.log("Token from localStorage:", token);
      console.log("Sending request to:", `${API_BASE}/api/appointments/${id}`);
      console.log("Headers:", {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      });
      const res = await fetch(`${API_BASE}/api/appointments/${id}`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json.message || "Failed to update status");
      }

      setAppointments((prev) =>
        prev.map((app) =>
          app._id === id ? { ...app, status: newStatus } : app
        )
      );

      setSnackbar({
        open: true,
        message: successMsg,
        severity: "success",
      });
    } catch (err) {
      console.error("Status update error", err);
      setSnackbar({
        open: true,
        message: err.message || "Error updating status",
        severity: "error",
      });
    }
  }

  async function cancelAppointment(id) {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/appointments/${id}/cancel`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json.message || "Failed to cancel appointment");
      }

      setAppointments((prev) =>
        prev.map((app) =>
          app._id === id ? { ...app, status: "canceled" } : app
        )
      );

      setSnackbar({
        open: true,
        message: "Appointment canceled",
        severity: "success",
      });
    } catch (err) {
      console.error("Cancel error", err);
      setSnackbar({
        open: true,
        message: err.message || "Error canceling appointment",
        severity: "error",
      });
    }
  }

  // =========================
  // Reschedule (edit date/time)
  // =========================
  function openEditDialog(appointment) {
    setEditTarget(appointment);

    const d = new Date(appointment.date);
    const dateStr = d.toISOString().slice(0, 10); // yyyy-mm-dd
    const timeStr = d.toTimeString().slice(0, 5); // hh:mm

    setEditDate(dateStr);
    setEditTime(timeStr);
    setEditDialogOpen(true);
  }

  async function saveReschedule() {
    if (!editTarget || !editDate || !editTime) {
      setSnackbar({
        open: true,
        message: "Please select date and time",
        severity: "warning",
      });
      return;
    }

    const [hours, minutes] = editTime.split(":").map(Number);
    const newDate = new Date(editDate);
    newDate.setHours(hours, minutes, 0, 0);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(
        `${API_BASE}/api/appointments/${editTarget._id}`,
        {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ date: newDate.toISOString() }),
        }
      );

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json.message || "Failed to reschedule");
      }

      setAppointments((prev) =>
        prev.map((app) =>
          app._id === editTarget._id
            ? { ...app, date: newDate.toISOString() }
            : app
        )
      );

      setSnackbar({
        open: true,
        message: "Appointment rescheduled successfully",
        severity: "success",
      });
      setEditDialogOpen(false);
      setEditTarget(null);
    } catch (err) {
      console.error("Reschedule error", err);
      setSnackbar({
        open: true,
        message: err.message || "Error rescheduling appointment",
        severity: "error",
      });
    }
  }

  // =========================
  // Render
  // =========================
  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mb: 3,
          alignItems: "center",
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: "bold",
            color: colors.secondary,
            fontFamily: fonts.primary,
          }}
        >
          Manage Appointments
        </Typography>

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            variant="outlined"
            onClick={() => setOpenScheduleEditor(true)}
            sx={{ borderColor: colors.secondary, color: colors.secondary }}
          >
            Edit Weekly Schedule
          </Button>
          <Button
            variant="outlined"
            onClick={() => setOpenSpecialDaysEditor(true)}
            sx={{ borderColor: colors.secondary, color: colors.secondary }}
          >
            Edit Special Days
          </Button>
          <Button
            variant="contained"
            onClick={() => setOpenAddTypeDialog(true)}
            sx={{
              bgcolor: colors.secondary,
              color: colors.backgroundSecondary,
            }}
          >
            Add Appointment Type
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadAppointments}
            disabled={loading}
            sx={{ borderColor: colors.secondary, color: colors.secondary }}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </Button>
        </Box>
      </Box>

      {/* Table */}
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Date &amp; Time</TableCell>
            <TableCell>Customer</TableCell>
            <TableCell>Service</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Notes</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {appointments.length === 0 && (
            <TableRow>
              <TableCell colSpan={6}>
                <Typography>No appointments found.</Typography>
              </TableCell>
            </TableRow>
          )}

          {appointments.map((app) => (
            <TableRow key={app._id}>
              <TableCell>{formatDateTime(app.date)}</TableCell>

              <TableCell>{userDisplay(app)}</TableCell>

              <TableCell>{app.appointmentTypeId?.name || "-"}</TableCell>

              <TableCell>
                <Chip
                  label={app.status}
                  color={statusColor(app.status)}
                  variant="outlined"
                  size="small"
                />
              </TableCell>

              <TableCell sx={{ maxWidth: 200 }}>
                <Typography variant="body2" noWrap title={app.notes || ""}>
                  {app.notes || "-"}
                </Typography>
              </TableCell>

              <TableCell align="right">
                {/* Approve / Confirm */}
                <IconButton
                  size="small"
                  title="Approve / Confirm"
                  onClick={() =>
                    updateStatus(app._id, "confirmed", "Appointment confirmed")
                  }
                  disabled={
                    app.status === "confirmed" || app.status === "canceled"
                  }
                >
                  <CheckIcon />
                </IconButton>

                {/* Mark completed */}
                <IconButton
                  size="small"
                  title="Mark as completed"
                  onClick={() =>
                    updateStatus(app._id, "completed", "Appointment completed")
                  }
                  disabled={app.status === "completed"}
                >
                  <DoneAllIcon />
                </IconButton>

                {/* Reject / cancel (via PUT -> status=canceled) */}
                <IconButton
                  size="small"
                  title="Reject (set canceled)"
                  onClick={() =>
                    updateStatus(app._id, "canceled", "Appointment canceled")
                  }
                  disabled={app.status === "canceled"}
                >
                  <CloseIcon />
                </IconButton>

                {/* Cancel via dedicated /cancel endpoint (same result, but uses your special route) */}
                {/* If you prefer to use only one style, you can remove one of the two cancel options */}
                {/* <IconButton
                  size="small"
                  title="Cancel via cancel endpoint"
                  onClick={() => cancelAppointment(app._id)}
                  disabled={app.status === "canceled"}
                >
                  <CancelIcon />
                </IconButton> */}

                {/* Reschedule */}
                <IconButton
                  size="small"
                  title="Edit date/time"
                  onClick={() => openEditDialog(app)}
                >
                  <EditIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Reschedule dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)}>
        <DialogTitle>Reschedule Appointment</DialogTitle>
        <DialogContent sx={{ mt: 1 }}>
          <TextField
            fullWidth
            label="Date"
            type="date"
            value={editDate}
            onChange={(e) => setEditDate(e.target.value)}
            sx={{ mt: 1, mb: 2 }}
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            fullWidth
            label="Time"
            type="time"
            value={editTime}
            onChange={(e) => setEditTime(e.target.value)}
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={saveReschedule}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Add Appointment Type Dialog */}
      <AddAppointmentTypeDialog
        open={openAddTypeDialog}
        onClose={() => setOpenAddTypeDialog(false)}
        onSuccess={() => {
          // Refresh after adding new type if needed
          loadAppointments();
        }}
      />

      {/* Weekly Schedule Editor */}
      <WeeklyScheduleEditor
        open={openScheduleEditor}
        onClose={() => setOpenScheduleEditor(false)}
        onSave={() => {
          loadAppointments();
        }}
      />

      {/* Special Days Editor */}
      <SpecialDaysEditor
        open={openSpecialDaysEditor}
        onClose={() => setOpenSpecialDaysEditor(false)}
        onSave={() => {
          loadAppointments();
        }}
      />
    </Box>
  );
}
