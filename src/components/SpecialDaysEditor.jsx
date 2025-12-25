import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography, TextField, IconButton, Divider, Tabs, Tab } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { colors } from '../context/globals';
import { useSnackbar } from '../hooks/useSnackbar';
import SnackbarNotification from '../components/SnackbarNotification';

export default function SpecialDaysEditor({ open, onClose, onSave }) {
    const [tabValue, setTabValue] = useState(0);
    const [specialHours, setSpecialHours] = useState([]);
    const [closedDays, setClosedDays] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newSpecialHour, setNewSpecialHour] = useState({ date: '', reason: '', timeSlots: [{ from: '09:00', to: '17:00' }] });
    const [newClosedDay, setNewClosedDay] = useState({ date: '', reason: '' });
    const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8080';
    const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

    useEffect(() => {
        if (open) {
            loadSpecialDays();
        }
    }, [open]);

    async function loadSpecialDays() {
        try {
            console.log('Fetching special days from server...');
            
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/api/clinic-schedule/special-days`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            const json = await res.json();
            
            console.log('Response from server:', json);

            setSpecialHours(json.data?.specialHours || []);
            setClosedDays(json.data?.closedDays || []);
            setLoading(false);
        } catch (err) {
            console.error('Error loading special days:', err);
            setSpecialHours([]);
            setClosedDays([]);
            setLoading(false);
        }
    }

    async function handleDeleteSpecialHour(date) {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/api/clinic-schedule/special-hours/${encodeURIComponent(date)}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) {
                throw new Error('Failed to delete special hours');
            }

            setSpecialHours(prev => prev.filter(sh => sh.date !== date));
            showSnackbar('Special hours deleted successfully', 'success');
        } catch (err) {
            console.error('Error deleting special hours:', err);
            showSnackbar('Error deleting special hours', 'error');
        }
    }

    async function handleDeleteClosedDay(date) {
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/api/clinic-schedule/closed-days/${encodeURIComponent(date)}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) {
                throw new Error('Failed to delete closed day');
            }

            setClosedDays(prev => prev.filter(cd => cd.date !== date));
            showSnackbar('Closed day deleted successfully', 'success');
        } catch (err) {
            console.error('Error deleting closed day:', err);
            showSnackbar('Error deleting closed day', 'error');
        }
    }

    async function handleAddSpecialHour() {
        if (!newSpecialHour.date) {
            showSnackbar('Please select a date', 'warning');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/api/clinic-schedule/special-hours`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    date: newSpecialHour.date,
                    timeSlots: newSpecialHour.timeSlots,
                    reason: newSpecialHour.reason
                })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.message || 'Failed to add special hours');
            }

            const result = await res.json();
            setSpecialHours(prev => [...prev, result.data]);
            setNewSpecialHour({ date: '', reason: '', timeSlots: [{ from: '09:00', to: '17:00' }] });
            showSnackbar('Special hours added successfully', 'success');
        } catch (err) {
            console.error('Error adding special hours:', err);
            showSnackbar('Error adding special hours: ' + err.message, 'error');
        }
    }

    async function handleAddClosedDay() {
        if (!newClosedDay.date) {
            showSnackbar('Please select a date', 'warning');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE}/api/clinic-schedule/closed-days`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    date: newClosedDay.date,
                    reason: newClosedDay.reason
                })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.message || 'Failed to add closed day');
            }

            const result = await res.json();
            setClosedDays(prev => [...prev, result.data]);
            setNewClosedDay({ date: '', reason: '' });
            showSnackbar('Closed day added successfully', 'success');
        } catch (err) {
            console.error('Error adding closed day:', err);
            showSnackbar('Error adding closed day: ' + err.message, 'error');
        }
    }

    function addTimeSlotToNew() {
        setNewSpecialHour(prev => ({
            ...prev,
            timeSlots: [...prev.timeSlots, { from: '09:00', to: '17:00' }]
        }));
    }

    function removeTimeSlotFromNew(index) {
        setNewSpecialHour(prev => ({
            ...prev,
            timeSlots: prev.timeSlots.filter((_, i) => i !== index)
        }));
    }

    function updateNewTimeSlot(index, field, value) {
        setNewSpecialHour(prev => ({
            ...prev,
            timeSlots: prev.timeSlots.map((slot, i) => i === index ? { ...slot, [field]: value } : slot)
        }));
    }

    function formatDate(dateStr) {
        return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    }

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ bgcolor: colors.backgroundSecondary, color: colors.secondary }}>
                Edit Special Days
            </DialogTitle>
            <DialogContent sx={{ mt: 2 }}>
                <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
                    <Tab label="Special Hours" />
                    <Tab label="Closed Days" />
                </Tabs>

                {loading ? (
                    <Typography>Loading...</Typography>
                ) : (
                    <>
                        {/* Special Hours Tab */}
                        {tabValue === 0 && (
                            <Box>
                                <Typography variant="h6" sx={{ mb: 2, color: colors.secondary }}>Existing Special Hours</Typography>
                                {specialHours.length === 0 ? (
                                    <Typography sx={{ fontStyle: 'italic', color: colors.text, mb: 3 }}>No special hours scheduled</Typography>
                                ) : (
                                    <Box sx={{ mb: 3 }}>
                                        {specialHours.map((sh) => (
                                            <Box key={sh.date} sx={{ mb: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1 }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>{formatDate(sh.date)}</Typography>
                                                    <IconButton onClick={() => handleDeleteSpecialHour(sh.date)} size="small" sx={{ color: 'error.main' }}>
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Box>
                                                {sh.reason && <Typography variant="body2" sx={{ mb: 1, fontStyle: 'italic' }}>{sh.reason}</Typography>}
                                                <Box sx={{ ml: 2 }}>
                                                    {sh.timeSlots?.map((slot, idx) => (
                                                        <Typography key={idx} variant="body2">{slot.from} - {slot.to}</Typography>
                                                    ))}
                                                </Box>
                                            </Box>
                                        ))}
                                    </Box>
                                )}

                                <Divider sx={{ my: 3 }} />

                                <Typography variant="h6" sx={{ mb: 2, color: colors.secondary }}>Add New Special Hours</Typography>
                                <TextField
                                    type="date"
                                    label="Date"
                                    value={newSpecialHour.date}
                                    onChange={(e) => setNewSpecialHour(prev => ({ ...prev, date: e.target.value }))}
                                    fullWidth
                                    sx={{ mb: 2 }}
                                    InputLabelProps={{ shrink: true }}
                                />
                                <TextField
                                    label="Reason (optional)"
                                    value={newSpecialHour.reason}
                                    onChange={(e) => setNewSpecialHour(prev => ({ ...prev, reason: e.target.value }))}
                                    fullWidth
                                    sx={{ mb: 2 }}
                                />
                                <Box sx={{ mb: 2 }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                        <Typography variant="subtitle2">Time Slots</Typography>
                                        <Button size="small" startIcon={<AddIcon />} onClick={addTimeSlotToNew}>Add Slot</Button>
                                    </Box>
                                    {newSpecialHour.timeSlots.map((slot, idx) => (
                                        <Box key={idx} sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 1 }}>
                                            <TextField
                                                type="time"
                                                label="From"
                                                value={slot.from}
                                                onChange={(e) => updateNewTimeSlot(idx, 'from', e.target.value)}
                                                size="small"
                                                InputLabelProps={{ shrink: true }}
                                            />
                                            <Typography>to</Typography>
                                            <TextField
                                                type="time"
                                                label="To"
                                                value={slot.to}
                                                onChange={(e) => updateNewTimeSlot(idx, 'to', e.target.value)}
                                                size="small"
                                                InputLabelProps={{ shrink: true }}
                                            />
                                            {newSpecialHour.timeSlots.length > 1 && (
                                                <IconButton size="small" onClick={() => removeTimeSlotFromNew(idx)} sx={{ color: 'error.main' }}>
                                                    <DeleteIcon />
                                                </IconButton>
                                            )}
                                        </Box>
                                    ))}
                                </Box>
                                <Button variant="contained" onClick={handleAddSpecialHour} sx={{ bgcolor: colors.secondary, color: colors.backgroundSecondary }}>
                                    Add Special Hours
                                </Button>
                            </Box>
                        )}

                        {/* Closed Days Tab */}
                        {tabValue === 1 && (
                            <Box>
                                <Typography variant="h6" sx={{ mb: 2, color: colors.secondary }}>Existing Closed Days</Typography>
                                {closedDays.length === 0 ? (
                                    <Typography sx={{ fontStyle: 'italic', color: colors.text, mb: 3 }}>No closed days scheduled</Typography>
                                ) : (
                                    <Box sx={{ mb: 3 }}>
                                        {closedDays.map((cd) => (
                                            <Box key={cd.date} sx={{ mb: 2, p: 2, bgcolor: '#f5f5f5', borderRadius: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <Box>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>{formatDate(cd.date)}</Typography>
                                                    {cd.reason && <Typography variant="body2" sx={{ fontStyle: 'italic' }}>{cd.reason}</Typography>}
                                                </Box>
                                                <IconButton onClick={() => handleDeleteClosedDay(cd.date)} size="small" sx={{ color: 'error.main' }}>
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Box>
                                        ))}
                                    </Box>
                                )}

                                <Divider sx={{ my: 3 }} />

                                <Typography variant="h6" sx={{ mb: 2, color: colors.secondary }}>Add New Closed Day</Typography>
                                <TextField
                                    type="date"
                                    label="Date"
                                    value={newClosedDay.date}
                                    onChange={(e) => setNewClosedDay(prev => ({ ...prev, date: e.target.value }))}
                                    fullWidth
                                    sx={{ mb: 2 }}
                                    InputLabelProps={{ shrink: true }}
                                />
                                <TextField
                                    label="Reason (optional)"
                                    value={newClosedDay.reason}
                                    onChange={(e) => setNewClosedDay(prev => ({ ...prev, reason: e.target.value }))}
                                    fullWidth
                                    sx={{ mb: 2 }}
                                />
                                <Button variant="contained" onClick={handleAddClosedDay} sx={{ bgcolor: colors.secondary, color: colors.backgroundSecondary }}>
                                    Add Closed Day
                                </Button>
                            </Box>
                        )}
                    </>
                )}
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={() => { onSave(); onClose(); }} variant="contained" sx={{ bgcolor: colors.secondary, color: colors.backgroundSecondary }}>
                    Done
                </Button>
            </DialogActions>   
            <SnackbarNotification
                open={snackbar.open}
                message={snackbar.message}
                severity={snackbar.severity}
                onClose={closeSnackbar}
            />
        </Dialog>
    );
}
