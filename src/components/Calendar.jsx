// src/components/Calendar.jsx
import React, { useEffect, useMemo, useState } from "react";
import { Box, Paper, Typography, IconButton } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { colors, fonts } from "../context/globals";
import AppointmentCard from "./AppointmentCard";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

function getMonthMatrix(year, month) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const daysInMonth = last.getDate();
  const startDay = first.getDay(); // 0 = Sunday

  const matrix = [];
  let week = new Array(7).fill(null);
  let dayCounter = 1;

  // Fill first week
  for (let i = startDay; i < 7; i++) {
    week[i] = new Date(year, month, dayCounter++);
  }
  matrix.push(week);

  while (dayCounter <= daysInMonth) {
    week = new Array(7).fill(null);
    for (let i = 0; i < 7 && dayCounter <= daysInMonth; i++) {
      week[i] = new Date(year, month, dayCounter++);
    }
    matrix.push(week);
  }

  return matrix;
}

function formatLocalDate(d) {
  if (!d) return null;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const dayNum = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayNum}`;
}

/**
 * bookedDays: Map<string(dateKey) -> string(time)>
 *   dateKey is "YYYY-MM-DD", value is appointment time "HH:MM"
 */
export default function Calendar({
  selected,
  onSelectDate,
  availableTimes,
  selectedTime,
  onSelectTime,
  appointments = [],
  onViewAppointment,
}) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [bookedDays, setBookedDays] = useState(new Map());
  const [loadingBookedDays, setLoadingBookedDays] = useState(false);

  const monthMatrix = useMemo(
    () => getMonthMatrix(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  }

  // Force English month names regardless of user's locale
  const monthName = new Date(viewYear, viewMonth, 1).toLocaleString("en-US", {
    month: "long",
  });

  useEffect(() => {
    // Fetch booked days for the current month
    setLoadingBookedDays(true);
    const token = localStorage.getItem('token');
    fetch(`${API_BASE}/api/appointments/fully-booked-days?month=${viewMonth}&year=${viewYear}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        const bookedMap = new Map();
        const fullyBookedDays = data.data || []; // ✅ Correct property name
        fullyBookedDays.forEach((day) => {
          const date = new Date(viewYear, viewMonth, day);
          const dateKey = formatLocalDate(date);
          bookedMap.set(dateKey, null); // no time for fully booked days
        });
        setBookedDays(bookedMap);
      })
      .catch((err) => {
        console.error("Error fetching booked days:", err);
        setBookedDays(new Map());
      })
      .finally(() => {
        setLoadingBookedDays(false);
      });
  }, [viewMonth, viewYear]);


  const todayMidnight = new Date();
  todayMidnight.setHours(0, 0, 0, 0);

  // Create a map of dates that have appointments
  const appointmentDays = useMemo(() => {
    const map = new Map();
    appointments.forEach((app) => {
      const key = formatLocalDate(new Date(app.date));
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key).push(app);
    });
    return map;
  }, [appointments]);

  // Get appointments for selected date
  const selectedDayAppointments = selected ? appointmentDays.get(formatLocalDate(selected)) || [] : [];

  return (
    <Paper
      sx={{ flex: 1, p: 2, bgcolor: colors.background, minWidth: 300 }}
      elevation={2}
    >
      {/* Month header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 1,
        }}
      >
        <Typography
          variant="h6"
          sx={{ color: colors.secondary, fontWeight: "bold" }}
        >
          {monthName} {viewYear}
        </Typography>

        <Box>
          <IconButton
            onClick={prevMonth}
            sx={{ color: colors.secondary }}
            aria-label="previous month"
          >
            <ChevronLeftIcon />
          </IconButton>
          <IconButton
            onClick={nextMonth}
            sx={{ color: colors.secondary }}
            aria-label="next month"
          >
            <ChevronRightIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Week days row */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 1,
          mb: 1,
        }}
      >
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <Box
            key={d}
            sx={{ textAlign: "center", fontSize: 12, color: colors.text }}
          >
            {d}
          </Box>
        ))}
      </Box>

      {/* Days grid */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(7, 1fr)",
          gap: 1,
        }}
      >
        {monthMatrix.map((week, wi) =>
          week.map((day, di) => {
            const isToday =
              day && day.toDateString() === new Date().toDateString();
            const isSelected =
              day && selected && day.toDateString() === selected.toDateString();
            const localDayKey = day ? formatLocalDate(day) : null;
            const appointmentTime = localDayKey
              ? bookedDays.get(localDayKey)
              : null || loadingBookedDays; // disable while loading
            const isFullyBooked = bookedDays.has(localDayKey);
            const hasAppointment = localDayKey && appointmentDays.has(localDayKey);
            const isPast = day && day < todayMidnight;
            const disabled = !day || isPast || loadingBookedDays || isFullyBooked; // booked future days are still clickable

            return (
              <Box
                key={`${wi}-${di}`}
                onClick={() => !disabled && !isFullyBooked && onSelectDate(day)}
                sx={{
                  height: 44,
                  borderRadius: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: disabled ? "default" : "pointer",
                  bgcolor: isSelected
                    ? colors.secondary
                    : hasAppointment
                      ? "#ffd6d6"
                      : isToday
                        ? colors.primary
                        : loadingBookedDays && !isPast && day
                          ? "#f0f0f0"
                          : "transparent",
                  color: isSelected
                    ? colors.backgroundSecondary
                    : hasAppointment
                      ? "#7a1a1a"
                      : isFullyBooked
                        ? colors.primary
                        : colors.text,
                  border: (disabled && !loadingBookedDays) ? 0.45 : loadingBookedDays ? 0 : 0.6,
                  borderColor: hasAppointment ? colors.primary : colors.shadow,
                  opacity: disabled ? 0.45 : 1,
                  transition: "background 0.15s",
                  "&:hover": !disabled && !isSelected
                    ? { bgcolor: "#f3f3f3" }
                    : undefined,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body2">
                    {day ? day.getDate() : ""}
                  </Typography>

                  {/* Indicator under the day */}
                  {day && !isFullyBooked && !isPast && (
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        mt: 0.5,
                        bgcolor: "#2ecc71", // available
                      }}
                    />
                  )}
                  {day && isFullyBooked && appointmentTime && (
                    <Typography
                      variant="caption"
                      sx={{
                        mt: 0.5,
                        color: "#7a1a1a",
                        fontSize: "0.65rem",
                      }}
                    >
                      {appointmentTime}
                    </Typography>
                  )}
                </Box>
              </Box>
            );
          })
        )}
      </Box>

      {/* Selected Day Appointments */}
      {selectedDayAppointments.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography
            variant="subtitle1"
            sx={{ color: colors.text, mb: 1, fontWeight: 600, fontFamily: fonts.primary }}
          >
            Your Appointments on {selected?.toLocaleDateString()}
          </Typography>
          {selectedDayAppointments.map((app) => (
            <AppointmentCard
              key={app._id}
              appointment={app}
              onViewDetails={onViewAppointment}
            />
          ))}
        </Box>
      )}

      {/* Time selection */}
      {availableTimes.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography
            variant="subtitle1"
            sx={{ color: colors.text, mb: 1, fontWeight: 600 }}
          >
            Available times
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {availableTimes.map((t) => {
              const isSel = selectedTime === t;
              return (
                <Box
                  key={t}
                  onClick={() => onSelectTime(t)}
                  sx={{
                    px: 2,
                    py: 1,
                    borderRadius: 2,
                    cursor: "pointer",
                    bgcolor: isSel ? colors.secondary : colors.button,
                    color: colors.backgroundSecondary,
                    fontWeight: 600,
                    fontSize: "0.85rem",
                  }}
                >
                  {t}
                </Box>
              );
            })}
          </Box>
        </Box>
      )}

      {/* Legend */}
      <Box
        sx={{
          mt: 2,
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
          fontSize: "0.75rem",
          color: colors.text,
        }}
      >
        <LegendDot color="#2ecc71" label="Available day" />
        <LegendDot color="#ffd6d6" borderColor={colors.shadow} label="Booked" />
        <LegendDot color="#cccccc" label="Past day" dim />
      </Box>
    </Paper>
  );
}

function LegendDot({ color, label, borderColor, dim }) {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
      <Box
        sx={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          bgcolor: color,
          border: borderColor ? `1px solid ${borderColor}` : "none",
          opacity: dim ? 0.5 : 1,
        }}
      />
      <span>{label}</span>
    </Box>
  );
}
