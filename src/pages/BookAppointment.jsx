import React, { useState, useEffect } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { colors, fonts } from '../context/globals';
import { useAuth } from '../context/AuthContext';
import Calendar from '../components/Calendar';
import AppointmentTypeList from '../components/AppointmentTypeList';

export default function ViewAppointments() {
    const [selected, setSelected] = useState(null);
    const [appointmentTypes, setAppointmentTypes] = useState([]);
    const [selectedType, setSelectedType] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);
    const { user } = useAuth();

    const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';
    const [bookedDays, setBookedDays] = useState(new Map());

    function formatLocalDate(d) {
        if (!d) return null;
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const dayNum = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${dayNum}`;
    }

    function formatTime(date) {
        const d = new Date(date);
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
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

    // Fetch appointments to mark booked days
    useEffect(() => {
        async function loadBookedDays() {
            if (!user) return;

            try {
                const today = new Date();
                const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                const end = new Date(today.getFullYear(), today.getMonth() + 2, 0);

                // If admin, fetch all appointments; otherwise fetch only user's appointments
                let url;
                if (user.admin) {
                    url = `${API_BASE}/api/appointments/date-range?startDate=${encodeURIComponent(start.toISOString())}&endDate=${encodeURIComponent(end.toISOString())}`;
                } else {
                    const userId = user._id || user.id;
                    url = `${API_BASE}/api/appointments/date-range?startDate=${encodeURIComponent(start.toISOString())}&endDate=${encodeURIComponent(end.toISOString())}&userId=${userId}`;
                }

                const res = await fetch(url);
                const json = await res.json();
                const items = json.data || [];

                const map = new Map();
                items.forEach(it => {
                    const d = new Date(it.date);
                    const dateKey = formatLocalDate(d);
                    const time = formatTime(d);
                    map.set(dateKey, time);
                });

                setBookedDays(map);
            } catch (err) {
                console.error('Failed loading booked days', err);
                setBookedDays(new Map());
            }
        }

        loadBookedDays();
    }, [user]);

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
            const time = formatTime(appointmentDate);
            setBookedDays(prev => {
                const next = new Map(prev);
                next.set(localKey, time);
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
                <Typography variant="h4" sx={{ fontWeight: 'bold', color: colors.secondary, fontFamily: fonts.primary }}>
                    {user?.admin ? 'View Appointments' : 'Book Appointment'}
                </Typography>
                {!user?.admin && (
                    <Button variant="contained" onClick={handleBook} sx={{ bgcolor: colors.secondary, color: colors.backgroundSecondary }}>Book Appointment</Button>
                )}
            </Box>

            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                {/* Left side: details + appointment types */}
                <AppointmentTypeList
                    appointmentTypes={appointmentTypes}
                    selectedType={selectedType}
                    onSelectType={setSelectedType}
                />

                {/* Right side calendar panel */}
                <Calendar
                    selected={selected}
                    onSelectDate={setSelected}
                    bookedDays={bookedDays}
                    availableTimes={availableTimes}
                    selectedTime={selectedTime}
                    onSelectTime={setSelectedTime}
                />
            </Box>
        </Box>
    );
}
