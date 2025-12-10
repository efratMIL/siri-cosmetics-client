import React from 'react';
import { Paper, Typography, List, ListItem, ListItemText } from '@mui/material';
import { colors } from '../context/globals';
import AppointmentTypeCard from './AppointmentTypeCard';

export default function AppointmentTypeList({ appointmentTypes, selectedType, onSelectType }) {
    return (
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
                        <AppointmentTypeCard
                            key={t._id || t.id}
                            appointmentType={t}
                            isSelected={isSel}
                            onSelect={onSelectType}
                        />
                    );
                })}
                {appointmentTypes.length === 0 && (
                    <ListItem>
                        <ListItemText primary="No services found" />
                    </ListItem>
                )}
            </List>
        </Paper>
    );
}
