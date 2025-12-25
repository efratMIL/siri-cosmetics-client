import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";
import { colors } from "../context/globals";
import { useSnackbar } from "../hooks/useSnackbar";
import SnackbarNotification from "./SnackbarNotification";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

export default function AddAppointmentTypeDialog({ open, onClose, onSuccess }) {
  const [newAppointmentType, setNewAppointmentType] = useState({
    name: "",
    description: "",
    price: "",
    durationMinutes: "",
  });
  const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

  async function handleAddAppointmentType() {
    if (
      !newAppointmentType.name ||
      !newAppointmentType.price ||
      !newAppointmentType.durationMinutes
    ) {
      showSnackbar("Please fill in all required fields", "error");
      return;
    }

    try {
      const body = {
        name: newAppointmentType.name,
        description: newAppointmentType.description,
        price: parseFloat(newAppointmentType.price),
        durationMinutes: parseInt(newAppointmentType.durationMinutes),
      };

      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/appointment-types`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showSnackbar(err.message || "Failed to create appointment type", "error");
        return;
      }

      await res.json();
      setNewAppointmentType({
        name: "",
        description: "",
        price: "",
        durationMinutes: "",
      });
      showSnackbar("Appointment type added successfully", "success");
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error("Error creating appointment type:", err);
      showSnackbar("Error creating appointment type", "error");
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{ bgcolor: colors.backgroundSecondary, color: colors.secondary }}
      >
        Add New Appointment Type
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <TextField
          fullWidth
          label="Service Name"
          required
          value={newAppointmentType.name}
          onChange={(e) =>
            setNewAppointmentType((prev) => ({
              ...prev,
              name: e.target.value,
            }))
          }
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Description"
          multiline
          rows={3}
          value={newAppointmentType.description}
          onChange={(e) =>
            setNewAppointmentType((prev) => ({
              ...prev,
              description: e.target.value,
            }))
          }
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Price (₪)"
          required
          type="number"
          value={newAppointmentType.price}
          onChange={(e) =>
            setNewAppointmentType((prev) => ({
              ...prev,
              price: e.target.value,
            }))
          }
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Duration (minutes)"
          required
          type="number"
          value={newAppointmentType.durationMinutes}
          onChange={(e) =>
            setNewAppointmentType((prev) => ({
              ...prev,
              durationMinutes: e.target.value,
            }))
          }
        />
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose} sx={{ color: colors.text }}>
          Cancel
        </Button>
        <Button
          onClick={handleAddAppointmentType}
          variant="contained"
          sx={{
            bgcolor: colors.secondary,
            color: colors.backgroundSecondary,
          }}
        >
          Add
        </Button>
        <SnackbarNotification
          open={snackbar.open}
          message={snackbar.message}
          severity={snackbar.severity}
          onClose={closeSnackbar}
        />
      </DialogActions>
    </Dialog>
  );
}
