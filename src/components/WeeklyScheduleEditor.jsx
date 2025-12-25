import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography, TextField, IconButton, Divider } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import { colors } from '../context/globals';
import { useSnackbar } from '../hooks/useSnackbar';
import SnackbarNotification from './SnackbarNotification';

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function WeeklyScheduleEditor({ open, onClose, onSave }) {
    const [schedule, setSchedule] = useState([]);
    const [loading, setLoading] = useState(true);
    const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';
    const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

    useEffect(() => {
        if (open) {
            loadSchedule();
        }
    }, [open]);

    async function loadSchedule() {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/api/clinic-schedule/basic`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const json = await res.json();
            const scheduleData = json.data || [];

            // Initialize schedule for all days (0-6) - always show all days
            const fullSchedule = daysOfWeek.map((day, index) => {
                const existing = scheduleData.find(s => s.dayOfWeek === index);
                return {
                    dayOfWeek: index,
                    dayName: day,
                    timeSlots: existing?.timeSlots || []
                };
            });

            setSchedule(fullSchedule);
        } catch (err) {
            console.error('Error loading schedule:', err);
            // Even on error, initialize with empty schedule for all days
            const emptySchedule = daysOfWeek.map((day, index) => ({
                dayOfWeek: index,
                dayName: day,
                timeSlots: []
            }));
            setSchedule(emptySchedule);
        } finally {
            setLoading(false);
        }
    }

    function addTimeSlot(dayIndex) {
        setSchedule(prev => {
            const newSchedule = [...prev];
            newSchedule[dayIndex] = {
                ...newSchedule[dayIndex],
                timeSlots: [...newSchedule[dayIndex].timeSlots, { from: '10:00', to: '18:00' }]
            };
            return newSchedule;
        });
    }

    function removeTimeSlot(dayIndex, slotIndex) {
        setSchedule(prev => {
            const newSchedule = [...prev];
            newSchedule[dayIndex] = {
                ...newSchedule[dayIndex],
                timeSlots: newSchedule[dayIndex].timeSlots.filter((_, idx) => idx !== slotIndex)
            };
            return newSchedule;
        });
    }

    function updateTimeSlot(dayIndex, slotIndex, field, value) {
        setSchedule(prev => {
            const newSchedule = [...prev];
            const updatedTimeSlots = [...newSchedule[dayIndex].timeSlots];
            updatedTimeSlots[slotIndex] = {
                ...updatedTimeSlots[slotIndex],
                [field]: value
            };
            newSchedule[dayIndex] = {
                ...newSchedule[dayIndex],
                timeSlots: updatedTimeSlots
            };
            return newSchedule;
        });
    }

    async function handleSave() {
        try {
            // Save each day's schedule
            const token = localStorage.getItem('token');
            for (const day of schedule) {
                console.log('Saving day:', day.dayOfWeek, 'with slots:', day.timeSlots);

                const response = await fetch(`${API_BASE}/api/clinic-schedule/basic`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        dayOfWeek: day.dayOfWeek,
                        timeSlots: day.timeSlots
                    })
                });

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    console.error('Failed to save day', day.dayOfWeek, ':', errorData);
                    throw new Error(errorData.message || `Failed to save ${day.dayName}`);
                }

                const result = await response.json();
                console.log('Successfully saved day:', day.dayOfWeek, result);
            }
            showSnackbar('Schedule saved successfully', 'success');
            onSave();
            onClose();
        } catch (err) {
            console.error('Error saving schedule:', err);
            showSnackbar('Error saving schedule: ' + err.message, 'error');
        }
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ bgcolor: colors.backgroundSecondary, color: colors.secondary }}>
                Edit Weekly Schedule
            </DialogTitle>
            <DialogContent sx={{ mt: 2 }}>
                {loading ? (
                    <Typography>Loading schedule...</Typography>
                ) : (
                    <Box>
                        {schedule.map((day, dayIndex) => (
                            <Box key={day.dayOfWeek} sx={{ mb: 3 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, bgcolor: colors.backgroundSecondary, p: 1.5, borderRadius: 1 }}>
                                    <Typography variant="h6" sx={{ color: colors.secondary, fontWeight: 'bold' }}>
                                        {day.dayName}
                                    </Typography>
                                    <Button
                                        onClick={() => addTimeSlot(dayIndex)}
                                        size="small"
                                        startIcon={<AddIcon />}
                                        variant="outlined"
                                        sx={{ borderColor: colors.secondary, color: colors.secondary }}
                                    >
                                        Add Time Slot
                                    </Button>
                                </Box>

                                <Box sx={{ ml: 2, mt: 2 }}>
                                    {day.timeSlots.length === 0 ? (
                                        <Typography variant="body2" sx={{ color: colors.text, fontStyle: 'italic', py: 2 }}>
                                            No available times - Closed
                                        </Typography>
                                    ) : (
                                        day.timeSlots.map((slot, slotIndex) => (
                                            <Box
                                                key={slotIndex}
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 2,
                                                    mb: 2,
                                                    p: 2,
                                                    bgcolor: '#f5f5f5',
                                                    borderRadius: 1
                                                }}
                                            >
                                                <TextField
                                                    type="time"
                                                    label="From"
                                                    value={slot.from}
                                                    onChange={(e) => updateTimeSlot(dayIndex, slotIndex, 'from', e.target.value)}
                                                    size="small"
                                                    sx={{ width: 150 }}
                                                    InputLabelProps={{ shrink: true }}
                                                />
                                                <Typography sx={{ color: colors.text, fontWeight: 500 }}>to</Typography>
                                                <TextField
                                                    type="time"
                                                    label="To"
                                                    value={slot.to}
                                                    onChange={(e) => updateTimeSlot(dayIndex, slotIndex, 'to', e.target.value)}
                                                    size="small"
                                                    sx={{ width: 150 }}
                                                    InputLabelProps={{ shrink: true }}
                                                />
                                                <IconButton
                                                    onClick={() => removeTimeSlot(dayIndex, slotIndex)}
                                                    size="small"
                                                    sx={{ color: 'error.main', ml: 'auto' }}
                                                    title="Delete time slot"
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Box>
                                        ))
                                    )}
                                </Box>
                                <Divider sx={{ mt: 2 }} />
                            </Box>
                        ))}
                    </Box>
                )}
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={onClose} sx={{ color: colors.text }}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    sx={{ bgcolor: colors.secondary, color: colors.backgroundSecondary }}
                    disabled={loading}
                >
                    Save
                </Button>
                <SnackbarNotification snackbar={snackbar} onClose={closeSnackbar} />
            </DialogActions>
        </Dialog>
    );
}
