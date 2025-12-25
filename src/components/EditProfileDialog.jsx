import React, { useState } from "react";
import { 
    Box, 
    Typography, 
    Dialog, 
    DialogTitle, 
    DialogContent, 
    DialogActions, 
    Button, 
    TextField,
    MenuItem,
    Chip,
    FormControl,
    InputLabel,
    Select,
    shouldSkipGeneratingVar
} from "@mui/material";
import { colors, API_BASE_URL } from "../context/globals";
import ShippingAddressManager from "./ShippingAddressManager";
import { useSnackbar } from "../hooks/useSnackbar";
import SnackbarNotification from "./SnackbarNotification";

const SKIN_TYPES = ['normal', 'dry', 'oily', 'combination', 'sensitive'];

export default function EditProfileDialog({ open, onClose, user, token, onSave }) {
    const [formData, setFormData] = useState({
        name: user?.name || '',
        phone: user?.phone || '',
        address: user?.address || '',
        shippingAddresses: user?.shippingAddresses || [],
        skinType: user?.cosmeticPreferences?.skinType || '',
        allergies: user?.cosmeticPreferences?.allergies || [],
        preferredTreatments: user?.cosmeticPreferences?.preferredTreatments || [],
        notes: user?.cosmeticPreferences?.notes || ''
    });
    const [allergyInput, setAllergyInput] = useState('');
    const [treatmentInput, setTreatmentInput] = useState('');
    const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

    React.useEffect(() => {
        if (open) {
            setFormData({
                name: user?.name || '',
                phone: user?.phone || '',
                address: user?.address || '',
                shippingAddresses: user?.shippingAddresses || [],
                skinType: user?.cosmeticPreferences?.skinType || '',
                allergies: user?.cosmeticPreferences?.allergies || [],
                preferredTreatments: user?.cosmeticPreferences?.preferredTreatments || [],
                notes: user?.cosmeticPreferences?.notes || ''
            });
            setAllergyInput('');
            setTreatmentInput('');
        }
    }, [open, user]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleAddAllergy = () => {
        if (allergyInput.trim() && !formData.allergies.includes(allergyInput.trim())) {
            setFormData({
                ...formData,
                allergies: [...formData.allergies, allergyInput.trim()]
            });
            setAllergyInput('');
        }
    };

    const handleRemoveAllergy = (allergyToRemove) => {
        setFormData({
            ...formData,
            allergies: formData.allergies.filter(a => a !== allergyToRemove)
        });
    };

    const handleAddTreatment = () => {
        if (treatmentInput.trim() && !formData.preferredTreatments.includes(treatmentInput.trim())) {
            setFormData({
                ...formData,
                preferredTreatments: [...formData.preferredTreatments, treatmentInput.trim()]
            });
            setTreatmentInput('');
        }
    };

    const handleRemoveTreatment = (treatmentToRemove) => {
        setFormData({
            ...formData,
            preferredTreatments: formData.preferredTreatments.filter(t => t !== treatmentToRemove)
        });
    };

    const handleSave = async () => {
        try {
            const updateData = {
                name: formData.name,
                phone: formData.phone,
                address: formData.address,
                shippingAddresses: formData.shippingAddresses,
                cosmeticPreferences: {
                    skinType: formData.skinType,
                    allergies: formData.allergies,
                    preferredTreatments: formData.preferredTreatments,
                    notes: formData.notes
                }
            };

            const headers = {
                'Content-Type': 'application/json'
            };
            
            // Only add Authorization header if token exists
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(`${API_BASE_URL}/api/users/${user._id}`, {
                method: 'PUT',
                headers,
                credentials: 'include',
                body: JSON.stringify(updateData)
            });

            if (!response.ok) {
                throw new Error('Failed to update profile');
            }

            const updatedUser = await response.json();
            onSave(updatedUser);
            onClose();
        } catch (error) {
            console.error('Error updating profile:', error);
            showSnackbar('Error updating profile', 'error');
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ color: colors.primary, fontWeight: 'bold' }}>
                Edit Profile
            </DialogTitle>
            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                    {/* Personal Information */}
                    <Typography variant="h6" sx={{ color: colors.secondary, mb: 1 }}>
                        Personal Information
                    </Typography>
                    <TextField
                        label="Name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        fullWidth
                    />
                    <TextField
                        label="Phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        fullWidth
                    />
                    <TextField
                        label="Address (Legacy)"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        fullWidth
                        helperText="Use Shipping Addresses below for better address management"
                    />

                    {/* Shipping Addresses */}
                    <Box sx={{ mt: 2 }}>
                        <ShippingAddressManager
                            addresses={formData.shippingAddresses}
                            onChange={(addresses) => setFormData({ ...formData, shippingAddresses: addresses })}
                        />
                    </Box>

                    {/* Cosmetic Preferences */}
                    <Typography variant="h6" sx={{ color: colors.secondary, mt: 2, mb: 1 }}>
                        Cosmetic Preferences
                    </Typography>
                    
                    <FormControl fullWidth>
                        <InputLabel>Skin Type</InputLabel>
                        <Select
                            name="skinType"
                            value={formData.skinType}
                            onChange={handleChange}
                            label="Skin Type"
                        >
                            <MenuItem value="">
                                <em>None</em>
                            </MenuItem>
                            {SKIN_TYPES.map(type => (
                                <MenuItem key={type} value={type}>
                                    {type.charAt(0).toUpperCase() + type.slice(1)}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    {/* Allergies */}
                    <Box>
                        <TextField
                            label="Add Allergy"
                            value={allergyInput}
                            onChange={(e) => setAllergyInput(e.target.value)}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddAllergy();
                                }
                            }}
                            fullWidth
                            InputProps={{
                                endAdornment: (
                                    <Button 
                                        onClick={handleAddAllergy}
                                        sx={{ color: colors.primary }}
                                    >
                                        Add
                                    </Button>
                                )
                            }}
                        />
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                            {formData.allergies.map((allergy, index) => (
                                <Chip
                                    key={index}
                                    label={allergy}
                                    onDelete={() => handleRemoveAllergy(allergy)}
                                    sx={{ 
                                        bgcolor: colors.backgroundSecondary,
                                        color: colors.text
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>

                    {/* Preferred Treatments */}
                    <Box>
                        <TextField
                            label="Add Preferred Treatment"
                            value={treatmentInput}
                            onChange={(e) => setTreatmentInput(e.target.value)}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddTreatment();
                                }
                            }}
                            fullWidth
                            InputProps={{
                                endAdornment: (
                                    <Button 
                                        onClick={handleAddTreatment}
                                        sx={{ color: colors.primary }}
                                    >
                                        Add
                                    </Button>
                                )
                            }}
                        />
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
                            {formData.preferredTreatments.map((treatment, index) => (
                                <Chip
                                    key={index}
                                    label={treatment}
                                    onDelete={() => handleRemoveTreatment(treatment)}
                                    sx={{ 
                                        bgcolor: colors.backgroundSecondary,
                                        color: colors.text
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>

                    {/* Notes */}
                    <TextField
                        label="Notes"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        multiline
                        rows={3}
                        fullWidth
                    />
                </Box>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} sx={{ color: colors.text }}>
                    Cancel
                </Button>
                <Button 
                    onClick={handleSave} 
                    variant="contained"
                    sx={{ 
                        bgcolor: colors.primary,
                        '&:hover': { bgcolor: colors.secondary }
                    }}
                >
                    Save
                </Button>
                <SnackbarNotification snackbar={snackbar} onClose={closeSnackbar} />
            </DialogActions>
        </Dialog>
    );
}
