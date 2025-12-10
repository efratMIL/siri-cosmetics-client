import React, { useState } from "react";
import { Box, Typography, IconButton } from "@mui/material";
import { Edit } from '@mui/icons-material';
import { colors } from "../context/globals";
import { useAuth } from "../context/AuthContext";
import EditProfileDialog from "../components/EditProfileDialog";

export default function Profile() {
    const { user, setUser, token } = useAuth();
    const [openEdit, setOpenEdit] = useState(false);

    const handleSaveProfile = (updatedUser) => {
        setUser(updatedUser, token);
    };

    return (<Box sx={{ position: 'relative' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" 
                sx={{ fontWeight: "bold", color: colors.secondary}}>
                    Hello {user?.name}
                </Typography>
                <IconButton 
                    sx={{ color: colors.primary }}
                    aria-label="edit profile"
                    onClick={() => setOpenEdit(true)}
                >
                    <Edit />
                </IconButton>
            </Box>
            {/* Add user profile here */}
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ 
                    p: 3, 
                    bgcolor: colors.backgroundSecondary, 
                    borderRadius: 2,
                    boxShadow: 1 
                }}>
                    <Typography variant="h6" sx={{ mb: 2, color: colors.primary }}>
                        Personal Information
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Name:</strong> {user.name}
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 1 }}>
                        <strong>Email:</strong> {user.email}
                    </Typography>
                    <Typography variant="body1">
                        <strong>Phone:</strong> {user.phone}
                    </Typography>
                     <Typography variant="body1">
                        <strong>Address:</strong> {user.address}
                    </Typography>
                    {user.cosmeticPreferences && (
                        <Typography variant="body1">
                            <strong>Cosmetic Preferences:</strong> 
                            {user.cosmeticPreferences.skinType && ` Skin Type: ${user.cosmeticPreferences.skinType};`}
                            {user.cosmeticPreferences.allergies && ` Allergies: ${user.cosmeticPreferences.allergies.join(", ")};` }
                            {user.cosmeticPreferences.preferredTreatments && `preferredTreatments ${user.cosmeticPreferences.preferredTreatments.join(", ")}.`}
                            {user.cosmeticPreferences.notes && ` Notes: ${user.cosmeticPreferences.notes}.`}
                        </Typography>
                    )}
                </Box>
            </Box>

            <EditProfileDialog
                open={openEdit}
                onClose={() => setOpenEdit(false)}
                user={user}
                token={token}
                onSave={handleSaveProfile}
            />
        </Box>
    );
}
