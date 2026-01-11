// src/pages/BookAppointment.jsx (or ViewAppointments.jsx)
import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { colors, fonts } from "../context/globals";
import { useAuth } from "../context/AuthContext";
import Calendar from "../components/Calendar";
import AppointmentTypeList from "../components/AppointmentTypeList";
import AppointmentDetailsDialog from "../components/AppointmentDetailsDialog";
import AppointmentCard from "../components/AppointmentCard";
import { useLoadingSignal } from "../hooks/showLoadingSignale";
import { useSnackbar } from "../hooks/useSnackbar";
import SnackbarNotification from "../components/SnackbarNotification";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";
const ACTIVE_STATUSES = ["active", "scheduled"];

export default function ViewAppointments() {
  const [selected, setSelected] = useState(null);
  const [appointmentTypes, setAppointmentTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [baseAvailableTimes, setBaseAvailableTimes] = useState([]);
  const { user } = useAuth();
  const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const { showLoading, hideLoading, LoadingComponent } = useLoadingSignal();

  const [appointments, setAppointments] = useState([]);

  // for details dialog
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  async function loadAvailableTimes(date) {
    console.log("Loading available times for date:", date);
    const token = localStorage.getItem('token');
    return fetch(
      `${API_BASE}/api/appointments/available-time-slots?date=${encodeURIComponent(
        date.toISOString()
      )}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )
      .then((res) => res.json())
      .then((json) => {
        console.log("Available times response:", json);
        return json.data || [];
      })
      .catch((err) => {
        console.error("Failed loading available times", err);
        return [];
      });
  }


  function formatLocalDate(d) {
    if (!d) return null;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const dayNum = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${dayNum}`;
  }

  function formatTime(date) {
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  }

  // =========================
  // Load appointment types
  // =========================
  useEffect(() => {
    async function loadTypes() {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_BASE}/api/appointment-types`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if(res.status === 401) navigate('/login');
        const json = await res.json();
        // server returns { message, count, data }
        setAppointmentTypes(json.data || []);
      } catch (err) {
        if(err.message === "Invalid or expired token" || res.status === 401) {
          console.log("Token invalid or expired, redirecting to login");
          navigate('/login');
        }
        console.error("Failed loading appointment types", err);
      }
    }

    loadTypes();
  }, []);

  // =========================
  // Load appointments
  // =========================
  async function loadAppointments() {
    if (!user) return;

    try {
      const today = new Date();
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const end = new Date(today.getFullYear(), today.getMonth() + 2, 0);

      let url;
      if (user.admin) {
        url = `${API_BASE}/api/appointments/date-range?startDate=${encodeURIComponent(
          start.toISOString()
        )}&endDate=${encodeURIComponent(end.toISOString())}`;
      } else {
        const userId = user._id || user.id;
        url = `${API_BASE}/api/appointments/date-range?startDate=${encodeURIComponent(
          start.toISOString()
        )}&endDate=${encodeURIComponent(
          end.toISOString()
        )}&userId=${userId}`;
      }

      const token = localStorage.getItem('token');
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const json = await res.json();
      const items = json.data || [];

      setAppointments(items);

    } catch (err) {
      console.error("Failed loading appointments", err);
      setAppointments([]);
    }
  }

  useEffect(() => {
    loadAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // =========================
  // Booking
  // =========================
  async function handleBook() {
    if (!user) {
      showSnackbar("Please login to book an appointment", "warning");
      return;
    }

    if (!selectedType) {
      showSnackbar("Please select an appointment type", "warning");
      return;
    }

    if (!selected) {
      showSnackbar("Please select a date", "warning");
      return;
    }

    if (!selectedTime) {
      showSnackbar("Please select a time", "warning");
      return;
    }

    const [h, m] = selectedTime.split(":").map(Number);
    const appointmentDate = new Date(selected);
    appointmentDate.setHours(h, m, 0, 0);

    try {
     
      const body = {
        userId: user._id || user.id,
        appointmentTypeId: selectedType._id || selectedType.id,
        date: appointmentDate.toISOString(),
      };

      const token = localStorage.getItem('token');
      const postRes = await fetch(`${API_BASE}/api/appointments`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!postRes.ok) {
        const err = await postRes.json().catch(() => ({}));
        showSnackbar(err.message || "Failed to create appointment", "error");
        return;
      }

      await postRes.json();
      setBaseAvailableTimes(b => b.filter(t => t !== selectedTime));
      showSnackbar("Appointment booked successfully", "success");

      // refresh appointments + calendar
      await loadAppointments();

      setSelectedTime(null);
      setSelectedType(null);
    } catch (err) {
      console.error("Booking error", err);
      showSnackbar("Error booking appointment", "error");
    }
  }

  // =========================
  // Calendar date selection
  // =========================
  async function handleSelectDate(date) {
    setSelected(date);
    setBaseAvailableTimes([]);
    showLoading();
    const times = await loadAvailableTimes(date);
    setBaseAvailableTimes(times);
    hideLoading();

    // For clients (non-admin): if that day has an ACTIVE appointment, open details
    if (!user?.admin) {
      const key = formatLocalDate(date);
      const appointmentForDay = appointments.find((a) => {
        return (
          formatLocalDate(new Date(a.date)) === key
        );
      });

      if (appointmentForDay) {
        setSelectedAppointment(appointmentForDay);
        setDetailsOpen(true);
      }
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
          alignItems: "center",
          justifyContent: "space-between",
          mb: 3,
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
          Book Appointment
        </Typography>

        <Button
          variant="contained"
          onClick={handleBook}
          sx={{
            bgcolor: colors.secondary,
            color: colors.backgroundSecondary,
          }}
          disabled={selected == null && selectedTime == null && selectedType == null}
        >
          Book Appointment
        </Button>
      </Box>

      {/* Main layout */}
      <Box
        sx={{
          display: "flex",
          gap: 3,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        {/* Left side: appointment types */}
        <AppointmentTypeList
          appointmentTypes={appointmentTypes}
          selectedType={selectedType}
          onSelectType={setSelectedType}
        />

        {/* Right side: calendar */}
        <Calendar
          selected={selected}
          onSelectDate={handleSelectDate}
          availableTimes={baseAvailableTimes}
          selectedTime={selectedTime}
          onSelectTime={setSelectedTime}
          appointments={appointments}
          onViewAppointment={(app) => {
            setSelectedAppointment(app);
            setDetailsOpen(true);
          }}
        />
      </Box>

      {/* Appointment details dialog */}
      <AppointmentDetailsDialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        appointment={selectedAppointment}
        onCancelSuccess={async () => {
          // after cancel, reload appointments & calendar
          await loadAppointments();
        }}
      />
      <SnackbarNotification snackbar={snackbar} onClose={closeSnackbar} />
      <LoadingComponent />
    </Box>
  );
}
