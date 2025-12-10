import React, { useMemo, useState, useEffect } from 'react';
import { Box, Paper, Typography, IconButton, Button, List, ListItem, ListItemText } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { colors, fonts } from '../context/globals';
import { useAuth } from '../context/AuthContext';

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

export default function BookAppointment() {
    const today = new Date();
    const [viewYear, setViewYear] = useState(today.getFullYear());
    const [viewMonth, setViewMonth] = useState(today.getMonth());
    const [selected, setSelected] = useState(null);
    const [appointmentTypes, setAppointmentTypes] = useState([]);
    const [selectedType, setSelectedType] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    const { user } = useAuth();

    const monthMatrix = useMemo(() => getMonthMatrix(viewYear, viewMonth), [viewYear, viewMonth]);

    function prevMonth() {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear(y => y - 1);
        } else setViewMonth(m => m - 1);
    }

    function nextMonth() {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear(y => y + 1);
        } else setViewMonth(m => m + 1);
    }

    // Force English month names regardless of user's locale
    const monthName = new Date(viewYear, viewMonth, 1).toLocaleString('en-US', { month: 'long' });

    const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';
    const [bookedDays, setBookedDays] = useState(new Set());

    function formatLocalDate(d) {
        if (!d) return null;
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const dayNum = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${dayNum}`;
    }

    useEffect(() => {
        // fetch appointment types from server
        async function loadTypes() {
            try {
                const res = await fetch(`${API_BASE}/api/appointment-types`);
                const json = await res.json();
                // server returns { message, count, data }
                setAppointmentTypes(json.data || []);
            } catch (err) {
                console.error('Failed loading appointment types', err);
            }
        }

        loadTypes();
    }, []);

    // Fetch appointments for the current visible month to mark booked days
    useEffect(() => {
        async function loadBookedDays() {
            try {
                const start = new Date(viewYear, viewMonth, 1);
                const end = new Date(viewYear, viewMonth + 1, 0);

                const res = await fetch(`${API_BASE}/api/appointments/date-range?startDate=${encodeURIComponent(start.toISOString())}&endDate=${encodeURIComponent(end.toISOString())}`);
                const json = await res.json();
                const items = json.data || [];

                const set = new Set(items.map(it => {
                    const d = new Date(it.date);
                    return formatLocalDate(d);
                }));

                setBookedDays(set);
            } catch (err) {
                console.error('Failed loading booked days', err);
                setBookedDays(new Set());
            }
        }

        loadBookedDays();
    }, [viewMonth, viewYear]);

    const availableTimes = ['09:00', '10:00', '11:30', '13:00', '15:00'];

    async function handleBook() {
        if (!user) {
            window.alert('Please login to book an appointment');
            return;
        }

        if (!selectedType) {
            window.alert('Please select an appointment type');
            return;
        }

        if (!selected) {
            window.alert('Please select a date');
            return;
        }

        if (!selectedTime) {
            window.alert('Please select a time');
            return;
        }

        // combine date + time
        const [h, m] = selectedTime.split(':').map(Number);
        const appointmentDate = new Date(selected);
        appointmentDate.setHours(h, m, 0, 0);

        try {
            // check availability for the day
            const checkRes = await fetch(`${API_BASE}/api/appointments/by-date?date=${encodeURIComponent(appointmentDate.toISOString())}`);
            const checkJson = await checkRes.json();
            const already = (checkJson.count !== undefined) ? checkJson.count : (checkJson.data ? checkJson.data.length : 0);
            if (already > 0) {
                window.alert('Selected day already has an appointment. Please choose another day.');
                return;
            }

            // post booking
            const body = {
                userId: user._id || user.id,
                appointmentTypeId: selectedType._id || selectedType.id,
                date: appointmentDate.toISOString(),
            };

            const postRes = await fetch(`${API_BASE}/api/appointments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!postRes.ok) {
                const err = await postRes.json().catch(() => ({}));
                window.alert(err.message || 'Failed to create appointment');
                return;
            }

            const created = await postRes.json();
            // Add booked day locally so calendar updates immediately (use local date key)
            const localKey = formatLocalDate(appointmentDate);
            setBookedDays(prev => {
                const next = new Set(prev);
                next.add(localKey);
                return next;
            });

            window.alert('Appointment booked successfully');
            // reset selections
            setSelected(null);
            setSelectedTime(null);
            setSelectedType(null);
        } catch (err) {
            console.error('Booking error', err);
            window.alert('Error booking appointment');
        }
    }

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: colors.secondary, fontFamily: fonts.primary }}>Book Appointment</Typography>
                <Button variant="contained" onClick={handleBook} sx={{ bgcolor: colors.secondary, color: colors.backgroundSecondary }}>Book Appointment</Button>
            </Box>

            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                {/* Left side: details + appointment types */}
                <Paper sx={{ flex: 1, p: 3, bgcolor: colors.backgroundSecondary, minWidth: 300 }} elevation={2}>
                    <Typography variant="h6" sx={{ mb: 2, color: colors.text }}>Your details</Typography>
                    <Typography variant="body2" sx={{ color: colors.text, mb: 2 }}>
                        Please choose a service from the list below, pick a date and time, then click "Book Appointment".
                    </Typography>

                    <Typography variant="subtitle1" sx={{ mb: 1, color: colors.text }}>Available Services</Typography>
                    <List sx={{ p: 0 }}>
                        {appointmentTypes.map(t => {
                            const isSel = selectedType && (selectedType._id === t._id);
                            return (
                                <ListItem
                                    key={t._id || t.id}
                                    button
                                    selected={isSel}
                                    onClick={() => setSelectedType(t)}
                                    sx={{
                                        mb: 1,
                                        borderRadius: 2,
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                                        bgcolor: isSel ? colors.secondary : 'white',
                                        color: isSel ? colors.backgroundSecondary : 'inherit',
                                        alignItems: 'flex-start',
                                        px: 2,
                                        py: 1.5,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', width: '100%', gap: 2, alignItems: 'center' }}>
                                        <Box sx={{ flex: 1 }}>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: isSel ? colors.backgroundSecondary : colors.text }}>{t.name}</Typography>
                                            {t.description && (
                                                <Typography variant="body2" sx={{ color: isSel ? colors.backgroundSecondary : colors.text, mt: 0.5 }}>{t.description}</Typography>
                                            )}
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                                            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: isSel ? colors.backgroundSecondary : colors.text }}>₪{t.price}</Typography>
                                            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isSel ? colors.backgroundSecondary : colors.text }}>{t.durationMinutes} min</Typography>
                                        </Box>
                                    </Box>
                                </ListItem>
                            );
                        })}
                        {appointmentTypes.length === 0 && (
                            <ListItem>
                                <ListItemText primary="No services found" />
                            </ListItem>
                        )}
                    </List>
                </Paper>

                {/* Right side calendar panel */}
                <Paper sx={{ flex: 1, p: 2, bgcolor: colors.background, minWidth: 300 }} elevation={2}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="h6" sx={{ color: colors.secondary, fontWeight: 'bold' }}>{monthName} {viewYear}</Typography>

                        <Box>
                            <IconButton onClick={prevMonth} sx={{ color: colors.secondary }} aria-label="previous month">
                                <ChevronLeftIcon />
                            </IconButton>
                            <IconButton onClick={nextMonth} sx={{ color: colors.secondary }} aria-label="next month">
                                <ChevronRightIcon />
                            </IconButton>
                        </Box>
                    </Box>

                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, mb: 1 }}>
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                            <Box key={d} sx={{ textAlign: 'center', fontSize: 12, color: colors.text }}>{d}</Box>
                        ))}
                    </Box>

                    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
                        {monthMatrix.map((week, wi) => (
                            week.map((day, di) => {
                                const isToday = day && day.toDateString() === new Date().toDateString();
                                const isSelected = day && selected && day.toDateString() === selected.toDateString();
                                const localDayKey = day ? formatLocalDate(day) : null;
                                const isBooked = localDayKey ? bookedDays.has(localDayKey) : false;
                                const disabled = !day || (day && day < new Date(new Date().setHours(0,0,0,0))) || isBooked;

                                return (
                                    <Box
                                        key={`${wi}-${di}`}
                                        onClick={() => !disabled && setSelected(day)}
                                        sx={{
                                            height: 44,
                                            borderRadius: 1,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: disabled ? 'default' : 'pointer',
                                            bgcolor: isSelected ? colors.secondary : (isToday ? colors.primary : (isBooked ? '#ffd6d6' : 'transparent')),
                                            color: isSelected ? colors.backgroundSecondary : (isBooked ? '#7a1a1a' : colors.text),
                                            border: '1px solid',
                                            borderColor: colors.shadow,
                                            opacity: disabled ? 0.45 : 1,
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                            <Typography variant="body2">{day ? day.getDate() : ''}</Typography>
                                            {day && !isBooked && (
                                                <Box sx={{ width: 6, height: 6, borderRadius: '50%', mt: 0.5, bgcolor: '#2ecc71' }} />
                                            )}
                                            {day && isBooked && (
                                                <Typography variant="caption" sx={{ mt: 0.5, color: '#7a1a1a' }}>Booked</Typography>
                                            )}
                                        </Box>
                                    </Box>
                                );
                            })
                        ))}
                    </Box>

                    <Box sx={{ mt: 2 }}>
                        <Typography variant="subtitle1" sx={{ color: colors.text, mb: 1 }}>Available times</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {availableTimes.map(t => {
                                const isSel = selectedTime === t;
                                return (
                                    <Box key={t} onClick={() => setSelectedTime(t)} sx={{ px: 2, py: 1, borderRadius: 2, cursor: 'pointer', bgcolor: isSel ? colors.secondary : colors.button, color: colors.backgroundSecondary, fontWeight: 600 }}>{t}</Box>
                                );
                            })}
                        </Box>
                    </Box>
                </Paper>
            </Box>
        </Box>
    );
}
