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
import { colors, fonts } from "../context/globals";
import { useAuth } from "../context/AuthContext";
import Calendar from "../components/Calendar";
import AppointmentTypeList from "../components/AppointmentTypeList";
import WeeklyScheduleEditor from "../components/WeeklyScheduleEditor";
import SpecialDaysEditor from "../components/SpecialDaysEditor";
import AppointmentDetailsDialog from "../components/AppointmentDetailsDialog";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";
const ACTIVE_STATUSES = ["scheduled", "confirmed"];

export default function ViewAppointments() {
  const [selected, setSelected] = useState(null);
  const [appointmentTypes, setAppointmentTypes] = useState([]);
  const [selectedType, setSelectedType] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const { user } = useAuth();

  const [openDialog, setOpenDialog] = useState(false);
  const [openScheduleEditor, setOpenScheduleEditor] = useState(false);
  const [openSpecialDaysEditor, setOpenSpecialDaysEditor] = useState(false);
  const [newAppointmentType, setNewAppointmentType] = useState({
    name: "",
    description: "",
    price: "",
    durationMinutes: "",
  });

  const [bookedDays, setBookedDays] = useState(new Map());
  const [appointments, setAppointments] = useState([]);

  // for details dialog
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const baseAvailableTimes = ["09:00", "10:00", "11:30", "13:00", "15:00"];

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
        const res = await fetch(`${API_BASE}/api/appointment-types`);
        const json = await res.json();
        // server returns { message, count, data }
        setAppointmentTypes(json.data || []);
      } catch (err) {
        console.error("Failed loading appointment types", err);
      }
    }

    loadTypes();
  }, []);

  // =========================
  // Load appointments & booked days
  // =========================
  async function loadAppointmentsAndBookedDays() {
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

      const res = await fetch(url);
      const json = await res.json();
      const items = json.data || [];

      setAppointments(items);

      // Only treat active (scheduled/confirmed) as "booked"
      const active = items.filter((it) => ACTIVE_STATUSES.includes(it.status));

      const map = new Map();
      active.forEach((it) => {
        const d = new Date(it.date);
        const dateKey = formatLocalDate(d);
        const time = formatTime(d);
        // if you ever support multiple per day, this can become an array
        map.set(dateKey, time);
      });

      setBookedDays(map);
    } catch (err) {
      console.error("Failed loading booked days", err);
      setBookedDays(new Map());
      setAppointments([]);
    }
  }

  useEffect(() => {
    loadAppointmentsAndBookedDays();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // =========================
  // Booking
  // =========================
  async function handleBook() {
    if (!user) {
      window.alert("Please login to book an appointment");
      return;
    }

    if (!selectedType) {
      window.alert("Please select an appointment type");
      return;
    }

    if (!selected) {
      window.alert("Please select a date");
      return;
    }

    if (!selectedTime) {
      window.alert("Please select a time");
      return;
    }

    const [h, m] = selectedTime.split(":").map(Number);
    const appointmentDate = new Date(selected);
    appointmentDate.setHours(h, m, 0, 0);

    try {
      // server-side will also check overlapping/time slot, but we do a quick pre-check
      const checkRes = await fetch(
        `${API_BASE}/api/appointments/by-date?date=${encodeURIComponent(
          appointmentDate.toISOString()
        )}`
      );
      const checkJson = await checkRes.json();
      const already =
        checkJson.count !== undefined
          ? checkJson.count
          : checkJson.data
          ? checkJson.data.length
          : 0;
      if (already > 0) {
        window.alert(
          "Selected day already has an appointment. Please choose another day."
        );
        return;
      }

      const body = {
        userId: user._id || user.id,
        appointmentTypeId: selectedType._id || selectedType.id,
        date: appointmentDate.toISOString(),
      };

      const postRes = await fetch(`${API_BASE}/api/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!postRes.ok) {
        const err = await postRes.json().catch(() => ({}));
        window.alert(err.message || "Failed to create appointment");
        return;
      }

      await postRes.json();

      window.alert("Appointment booked successfully");

      // refresh appointments + calendar
      await loadAppointmentsAndBookedDays();

      setSelected(null);
      setSelectedTime(null);
      setSelectedType(null);
    } catch (err) {
      console.error("Booking error", err);
      window.alert("Error booking appointment");
    }
  }

  // =========================
  // Add appointment type (admin)
  // =========================
  async function handleAddAppointmentType() {
    if (
      !newAppointmentType.name ||
      !newAppointmentType.price ||
      !newAppointmentType.durationMinutes
    ) {
      window.alert("Please fill in all required fields");
      return;
    }

    try {
      const body = {
        name: newAppointmentType.name,
        description: newAppointmentType.description,
        price: parseFloat(newAppointmentType.price),
        durationMinutes: parseInt(newAppointmentType.durationMinutes),
      };

      const res = await fetch(`${API_BASE}/api/appointment-types`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        window.alert(err.message || "Failed to create appointment type");
        return;
      }

      const created = await res.json();
      setAppointmentTypes((prev) => [...prev, created.data || created]);
      setOpenDialog(false);
      setNewAppointmentType({
        name: "",
        description: "",
        price: "",
        durationMinutes: "",
      });
      window.alert("Appointment type created successfully");
    } catch (err) {
      console.error("Error creating appointment type:", err);
      window.alert("Error creating appointment type");
    }
  }

  // =========================
  // Calendar date selection
  // =========================
  function handleSelectDate(date) {
    setSelected(date);

    // For clients (non-admin): if that day has an ACTIVE appointment, open details
    if (!user?.admin) {
      const key = formatLocalDate(date);
      const appointmentForDay = appointments.find((a) => {
        return (
          ACTIVE_STATUSES.includes(a.status) &&
          formatLocalDate(new Date(a.date)) === key
        );
      });
      if (appointmentForDay) {
        setSelectedAppointment(appointmentForDay);
        setDetailsOpen(true);
      }
    }
  }

  // For booking: if selected day already has an active appointment -> no times
  const selectedDayKey = selected ? formatLocalDate(selected) : null;
  const isSelectedBooked = selectedDayKey
    ? bookedDays.has(selectedDayKey)
    : false;
  const timesForSelectedDay = !isSelectedBooked ? baseAvailableTimes : [];

  const upcomingAppointments = appointments.filter((a) =>
    ACTIVE_STATUSES.includes(a.status)
  );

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
          {user?.admin ? "View Appointments" : "Book Appointment"}
        </Typography>

        {user?.admin ? (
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
              onClick={() => setOpenDialog(true)}
              sx={{
                bgcolor: colors.secondary,
                color: colors.backgroundSecondary,
              }}
            >
              Add Appointment Type
            </Button>
          </Box>
        ) : (
          <Button
            variant="contained"
            onClick={handleBook}
            sx={{
              bgcolor: colors.secondary,
              color: colors.backgroundSecondary,
            }}
            disabled={isSelectedBooked} // can't book on a booked day
          >
            Book Appointment
          </Button>
        )}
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
          bookedDays={bookedDays}
          availableTimes={timesForSelectedDay}
          selectedTime={selectedTime}
          onSelectTime={setSelectedTime}
        />
      </Box>

      {/* Client: My Upcoming Appointments */}
      {!user?.admin && (
        <Box sx={{ mt: 4 }}>
          <Typography
            variant="h6"
            sx={{
              mb: 2,
              fontFamily: fonts.primary,
              color: colors.secondary,
            }}
          >
            My Upcoming Appointments
          </Typography>

          {upcomingAppointments.length === 0 ? (
            <Typography variant="body2">
              You have no upcoming appointments.
            </Typography>
          ) : (
            upcomingAppointments.map((app) => (
              <Box
                key={app._id}
                sx={{
                  p: 2,
                  mb: 1.5,
                  borderRadius: 2,
                  border: "1px solid " + colors.shadow,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Box>
                  <Typography variant="body2">
                    {new Date(app.date).toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {app.appointmentTypeId?.name || "Service"} — status:{" "}
                    {app.status}
                  </Typography>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setSelectedAppointment(app);
                    setDetailsOpen(true);
                  }}
                >
                  View Details
                </Button>
              </Box>
            ))
          )}
        </Box>
      )}

      {/* Dialog for adding appointment type (admin) */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
      >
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
          <Button onClick={() => setOpenDialog(false)} sx={{ color: colors.text }}>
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
        </DialogActions>
      </Dialog>

      {/* Weekly Schedule Editor (admin) */}
      <WeeklyScheduleEditor
        open={openScheduleEditor}
        onClose={() => setOpenScheduleEditor(false)}
        onSave={() => {
          // Refresh after schedule changes if needed
          loadAppointmentsAndBookedDays();
        }}
      />

      {/* Special Days Editor (admin) */}
      <SpecialDaysEditor
        open={openSpecialDaysEditor}
        onClose={() => setOpenSpecialDaysEditor(false)}
        onSave={() => {
          // Refresh if special days affect open/close times in future
          loadAppointmentsAndBookedDays();
        }}
      />

      {/* Appointment details dialog (client) */}
      <AppointmentDetailsDialog
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        appointment={selectedAppointment}
        onCancelSuccess={async () => {
          // after cancel, reload appointments & calendar
          await loadAppointmentsAndBookedDays();
        }}
      />
    </Box>
  );
}
