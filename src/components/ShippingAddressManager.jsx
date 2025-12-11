import React, { useState } from "react";
import {
    Box,
    Typography,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    MenuItem,
    Card,
    CardContent,
    IconButton,
    Chip,
    FormControl,
    InputLabel,
    Select
} from "@mui/material";
import { Add, Delete, Edit, CheckCircle } from "@mui/icons-material";
import { colors } from "../context/globals";

const COUNTRIES = [
    'Israel',
    'United States',
    'United Kingdom',
    'Canada',
    'Australia',
    'France',
    'Germany',
    'Italy',
    'Spain',
    'Other'
];

export default function ShippingAddressManager({ addresses = [], onChange }) {
    const [openDialog, setOpenDialog] = useState(false);
    const [editingIndex, setEditingIndex] = useState(null);
    const [formData, setFormData] = useState({
        country: '',
        city: '',
        street: '',
        number: '',
        aptNumber: '',
        isDefault: false
    });

    const handleOpenDialog = (index = null) => {
        if (index !== null) {
            setFormData({ ...addresses[index] });
            setEditingIndex(index);
        } else {
            setFormData({
                country: '',
                city: '',
                street: '',
                number: '',
                aptNumber: '',
                isDefault: addresses.length === 0 // First address is default
            });
            setEditingIndex(null);
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingIndex(null);
        setFormData({
            country: '',
            city: '',
            street: '',
            number: '',
            aptNumber: '',
            isDefault: false
        });
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSave = () => {
        if (!formData.country || !formData.city || !formData.street || !formData.number) {
            alert('Please fill in all required fields');
            return;
        }

        let updatedAddresses = [...addresses];

        // If setting as default, remove default from others
        if (formData.isDefault) {
            updatedAddresses = updatedAddresses.map(addr => ({
                ...addr,
                isDefault: false
            }));
        }

        if (editingIndex !== null) {
            updatedAddresses[editingIndex] = formData;
        } else {
            updatedAddresses.push(formData);
        }

        onChange(updatedAddresses);
        handleCloseDialog();
    };

    const handleDelete = (index) => {
        if (window.confirm('Are you sure you want to delete this address?')) {
            const updatedAddresses = addresses.filter((_, i) => i !== index);
            // If deleted address was default and there are other addresses, make first one default
            if (addresses[index].isDefault && updatedAddresses.length > 0) {
                updatedAddresses[0].isDefault = true;
            }
            onChange(updatedAddresses);
        }
    };

    const handleSetDefault = (index) => {
        const updatedAddresses = addresses.map((addr, i) => ({
            ...addr,
            isDefault: i === index
        }));
        onChange(updatedAddresses);
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" sx={{ color: colors.secondary }}>
                    Shipping Addresses
                </Typography>
                <Button
                    startIcon={<Add />}
                    onClick={() => handleOpenDialog()}
                    sx={{ color: colors.primary }}
                >
                    Add Address
                </Button>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {addresses.length === 0 ? (
                    <Typography variant="body2" sx={{ color: colors.text, fontStyle: 'italic' }}>
                        No shipping addresses added yet.
                    </Typography>
                ) : (
                    addresses.map((address, index) => (
                        <Card key={index} sx={{ bgcolor: colors.backgroundSecondary }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <Box sx={{ flex: 1 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                            <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                                {address.street} {address.number}
                                                {address.aptNumber && `, Apt ${address.aptNumber}`}
                                            </Typography>
                                            {address.isDefault && (
                                                <Chip
                                                    label="Default"
                                                    size="small"
                                                    color="primary"
                                                    sx={{ bgcolor: colors.primary }}
                                                />
                                            )}
                                        </Box>
                                        <Typography variant="body2" sx={{ color: colors.text }}>
                                            {address.city}, {address.country}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        {!address.isDefault && (
                                            <IconButton
                                                size="small"
                                                onClick={() => handleSetDefault(index)}
                                                sx={{ color: colors.secondary }}
                                                title="Set as default"
                                            >
                                                <CheckCircle />
                                            </IconButton>
                                        )}
                                        <IconButton
                                            size="small"
                                            onClick={() => handleOpenDialog(index)}
                                            sx={{ color: colors.primary }}
                                        >
                                            <Edit />
                                        </IconButton>
                                        <IconButton
                                            size="small"
                                            onClick={() => handleDelete(index)}
                                            sx={{ color: colors.text }}
                                        >
                                            <Delete />
                                        </IconButton>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    ))
                )}
            </Box>

            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ color: colors.primary, fontWeight: 'bold' }}>
                    {editingIndex !== null ? 'Edit Address' : 'Add New Address'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                        <FormControl fullWidth required>
                            <InputLabel>Country</InputLabel>
                            <Select
                                name="country"
                                value={formData.country}
                                onChange={handleChange}
                                label="Country"
                            >
                                {COUNTRIES.map(country => (
                                    <MenuItem key={country} value={country}>
                                        {country}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <TextField
                            label="City"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            required
                            fullWidth
                        />

                        <TextField
                            label="Street"
                            name="street"
                            value={formData.street}
                            onChange={handleChange}
                            required
                            fullWidth
                        />

                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                label="Number"
                                name="number"
                                value={formData.number}
                                onChange={handleChange}
                                required
                                sx={{ flex: 1 }}
                            />

                            <TextField
                                label="Apt Number (Optional)"
                                name="aptNumber"
                                value={formData.aptNumber}
                                onChange={handleChange}
                                sx={{ flex: 1 }}
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} sx={{ color: colors.text }}>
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
                        {editingIndex !== null ? 'Update' : 'Add'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
