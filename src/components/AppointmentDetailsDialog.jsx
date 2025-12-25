// src/components/AppointmentDetailsDialog.jsx
import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
} from "@mui/material";
import { colors, fonts } from "../context/globals";
import { useSnackbar } from "../hooks/useSnackbar";
import SnackbarNotification from "./SnackbarNotification";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

function formatDateTime(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "-";
  const date = d.toLocaleDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return `${date} • ${time}`;
}

export default function AppointmentDetailsDialog({
  open,
  onClose,
  appointment,
  onCancelSuccess, // callback(updatedAppointment) from parent
}) {
  const [loading, setLoading] = useState(false);
  const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

  if (!appointment) {
    return (
      <Dialog open={open} onClose={onClose}>
        <DialogTitle>Appointment Details</DialogTitle>
        <DialogContent>
          <Typography>No appointment selected.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Close</Button>
        </DialogActions>
      </Dialog>
    );
  }

  const { _id, date, status, notes, appointmentTypeId } = appointment;

  const isFuture = new Date(date) > new Date();
  const canCancel =
    (status === "scheduled" || status === "confirmed") && isFuture;

  async function handleCancel() {
    if (!canCancel) return;

    const ok = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );
    if (!ok) return;

    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/api/appointments/${_id}/cancel`, {
        method: "PATCH",
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(json.message || "Failed to cancel appointment");
      }

      // let parent update its list / calendar
      if (onCancelSuccess) {
        onCancelSuccess(json.data || json);
      }

      showSnackbar("Appointment canceled successfully", "success");
      onClose();
    } catch (err) {
      console.error("Cancel appointment error:", err);
      showSnackbar(err.message || "Error canceling appointment", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          bgcolor: colors.backgroundSecondary,
          color: colors.secondary,
          fontFamily: fonts.primary,
          fontWeight: "bold",
        }}
      >
        Appointment Details
      </DialogTitle>

      <DialogContent sx={{ mt: 1 }}>
        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Date &amp; Time
          </Typography>
          <Typography variant="body1">{formatDateTime(date)}</Typography>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Service
          </Typography>
          <Typography variant="body1">
            {appointmentTypeId?.name || "Service"}
          </Typography>
          {appointmentTypeId?.durationMinutes && (
            <Typography variant="body2" color="text.secondary">
              Duration: {appointmentTypeId.durationMinutes} minutes
            </Typography>
          )}
          {appointmentTypeId?.price !== undefined && (
            <Typography variant="body2" color="text.secondary">
              Price: ₪{appointmentTypeId.price}
            </Typography>
          )}
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Status
          </Typography>
          <Typography
            variant="body1"
            sx={{
              textTransform: "capitalize",
            }}
          >
            {status}
          </Typography>
        </Box>

        <Box sx={{ mb: 1 }}>
          <Typography variant="subtitle2" color="text.secondary">
            Notes
          </Typography>
          <Typography variant="body1">
            {notes && notes.trim() ? notes : "No notes"}
          </Typography>
        </Box>

        {!canCancel && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ mt: 1, display: "block" }}
          >
            This appointment cannot be canceled (either in the past or not in a
            cancelable status).
          </Typography>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} sx={{ color: colors.text }}>
          Close
        </Button>
        {canCancel && (
          <Button
            onClick={handleCancel}
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: colors.secondary,
              color: colors.backgroundSecondary,
              "&:hover": { bgcolor: colors.primary },
            }}
          >
            {loading ? "Canceling..." : "Cancel Appointment"}
          </Button>
        )}
        <SnackbarNotification snackbar={snackbar} onClose={closeSnackbar} />
      </DialogActions>
    </Dialog>
  );
}
