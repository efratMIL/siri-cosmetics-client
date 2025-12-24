import React, { useState } from "react";
import { Box, Typography, IconButton, Button } from "@mui/material";
import { Edit } from '@mui/icons-material';
import { Link as RouterLink } from "react-router-dom";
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
                    
                    {/* Shipping Addresses */}
                    {user.shippingAddresses && user.shippingAddresses.length > 0 && (
                        <>
                            <Typography variant="h6" sx={{ mt: 3, mb: 2, color: colors.primary }}>
                                Shipping Addresses
                            </Typography>
                            {user.shippingAddresses.map((address, index) => (
                                <Box key={index} sx={{ mb: 2, pl: 2 }}>
                                    <Typography variant="body1" sx={{ mb: 0.5 }}>
                                        <strong>
                                            {address.street} {address.number}
                                            {address.aptNumber && `, Apt ${address.aptNumber}`}
                                            {address.isDefault && ' (Default)'}
                                        </strong>
                                    </Typography>
                                    <Typography variant="body2" sx={{ color: colors.text }}>
                                        {address.city}, {address.country}
                                    </Typography>
                                </Box>
                            ))}
                        </>
                    )}

                    {user.cosmeticPreferences && (
                        <>
                            <Typography variant="h6" sx={{ mt: 3, mb: 2, color: colors.primary }}>
                                Cosmetic Preferences
                            </Typography>
                            {user.cosmeticPreferences.skinType && (
                                <Typography variant="body1" sx={{ mb: 1 }}>
                                    <strong>Skin Type:</strong> {user.cosmeticPreferences.skinType.charAt(0).toUpperCase() + user.cosmeticPreferences.skinType.slice(1)}
                                </Typography>
                            )}
                            {user.cosmeticPreferences.allergies && user.cosmeticPreferences.allergies.length > 0 && (
                                <Typography variant="body1" sx={{ mb: 1 }}>
                                    <strong>Allergies:</strong> {user.cosmeticPreferences.allergies.join(", ")}
                                </Typography>
                            )}
                            {user.cosmeticPreferences.preferredTreatments && user.cosmeticPreferences.preferredTreatments.length > 0 && (
                                <Typography variant="body1" sx={{ mb: 1 }}>
                                    <strong>Preferred Treatments:</strong> {user.cosmeticPreferences.preferredTreatments.join(", ")}
                                </Typography>
                            )}
                            {user.cosmeticPreferences.notes && (
                                <Typography variant="body1" sx={{ mb: 1 }}>
                                    <strong>Notes:</strong> {user.cosmeticPreferences.notes}
                                </Typography>
                            )}
                        </>
                    )}
                </Box>
                
                {/* Order History Button */}
                <Box sx={{ mt: 3 }}>
                    <Button
                        component={RouterLink}
                        to="/order-history"
                        variant="contained"
                        sx={{
                            backgroundColor: colors.primary,
                            color: colors.secondary,
                            textTransform: 'none',
                            '&:hover': { backgroundColor: colors.button }
                        }}
                    >
                        View Order History
                    </Button>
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
