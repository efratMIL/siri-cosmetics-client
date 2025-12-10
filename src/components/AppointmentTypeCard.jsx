import React from 'react';
import { Box, ListItem, Typography } from '@mui/material';
import { colors } from '../context/globals';

export default function AppointmentTypeCard({ appointmentType, isSelected, onSelect }) {
    return (
        <ListItem
            component="div"
            selected={isSelected}
            onClick={() => onSelect(appointmentType)}
            sx={{
                mb: 1,
                borderRadius: 2,
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                bgcolor: isSelected ? colors.secondary : 'white',
                color: isSelected ? colors.backgroundSecondary : 'inherit',
                alignItems: 'flex-start',
                px: 2,
                py: 1.5,
                cursor: 'pointer',
                '&:hover': {
                    opacity: 0.9,
                },
            }}
        >
            <Box sx={{ display: 'flex', width: '100%', gap: 2, alignItems: 'center' }}>
                <Box sx={{ flex: 1 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: isSelected ? colors.backgroundSecondary : colors.text }}>
                        {appointmentType.name}
                    </Typography>
                    {appointmentType.description && (
                        <Typography variant="body2" sx={{ color: isSelected ? colors.backgroundSecondary : colors.text, mt: 0.5 }}>
                            {appointmentType.description}
                        </Typography>
                    )}
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: isSelected ? colors.backgroundSecondary : colors.text }}>
                        ₪{appointmentType.price}
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isSelected ? colors.backgroundSecondary : colors.text }}>
                        {appointmentType.durationMinutes} min
                    </Typography>
                </Box>
            </Box>
        </ListItem>
    );
}
