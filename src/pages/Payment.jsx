import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    Divider,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Radio,
    RadioGroup,
    FormControlLabel,
    FormLabel
} from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import CartWindow from '../components/CartWindow';
import { colors, API_BASE_URL } from '../context/globals';
import { useAuth } from '../context/AuthContext';
import { useSnackbar } from '../hooks/useSnackbar';
import SnackbarNotification from '../components/SnackbarNotification';

export default function Payment() {
    const navigate = useNavigate();
    const { cart } = useCart() || { cart: { items: [] } };
    const { user } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const [useShippingAddress, setUseShippingAddress] = useState('custom');
    const [selectedAddressId, setSelectedAddressId] = useState('');
    const items = cart?.items || [];
    const total = items.reduce((sum, it) => sum + (it.product?.price || 0) * it.quantity, 0);
    const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

    const userShippingAddresses = user?.shippingAddresses || [];
    const hasShippingAddresses = userShippingAddresses.length > 0;

    useEffect(() => {
        // Pre-fill user data
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');

            // Auto-select default address if exists
            if (hasShippingAddresses) {
                const defaultAddress = userShippingAddresses.find(addr => addr.isDefault);
                if (defaultAddress) {
                    setUseShippingAddress('saved');
                    setSelectedAddressId(defaultAddress._id);
                    updateAddressFromSaved(defaultAddress);
                }
            }
        }
    }, [user, hasShippingAddresses]);

    const updateAddressFromSaved = (addressObj) => {
        if (addressObj) {
            const fullAddress = `${addressObj.street} ${addressObj.number}${addressObj.aptNumber ? ', Apt ' + addressObj.aptNumber : ''}, ${addressObj.city}, ${addressObj.country}`;
            setAddress(fullAddress);
        }
    };

    const handleAddressTypeChange = (e) => {
        const value = e.target.value;
        setUseShippingAddress(value);

        if (value === 'saved' && hasShippingAddresses) {
            const defaultAddress = userShippingAddresses.find(addr => addr.isDefault) || userShippingAddresses[0];
            setSelectedAddressId(defaultAddress._id);
            updateAddressFromSaved(defaultAddress);
        } else if (value === 'custom') {
            setAddress(user?.address || '');
            setSelectedAddressId('');
        }
    };

    const handleSavedAddressChange = (e) => {
        const addressId = e.target.value;
        setSelectedAddressId(addressId);
        const selectedAddress = userShippingAddresses.find(addr => addr._id === addressId);
        updateAddressFromSaved(selectedAddress);
    };

    async function handlePayWithPayPal() {
        try {
            if (!items.length) {
                showSnackbar("Your cart is empty", "error");
                return;
            }

            const response = await fetch(`${API_BASE_URL}/api/orders/checkout`, {
                method: "POST",
                credentials: "include", // חשוב אם את משתמשת ב־cookies ל־auth
                headers: {
                    "Content-Type": "application/json",
                    // אם את עדיין על Authorization header במקום cookies:
                    // "Authorization": "Bearer " + yourToken
                },
                body: JSON.stringify({
                    items,
                    billingDetails: { name, email, address },
                }),
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err.message || "Error while creating order");
            }

            const data = await response.json();
            console.log("ORDER CREATED:", data.order);
            showSnackbar("Order created successfully!", "success");

            // פה אפשר לרוקן עגלה / לנווט למסך תודה
            // navigate("/thank-you");
        } catch (err) {
            console.error(err);
            showSnackbar(err.message || "Error during payment", "error");
        }
    }
    return (
        <Box sx={{ maxWidth: 1000, mx: 'auto', p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Button
                    startIcon={<ArrowBack />}
                    onClick={() => navigate('/products')}
                    sx={{ 
                        color: colors.secondary,
                        mr: 2,
                        '&:hover': {
                            bgcolor: colors.background,
                        }
                    }}
                >
                    Back to Shopping
                </Button>
                <Typography variant="h4" sx={{ color: colors.secondary, fontWeight: 'bold' }}>
                    Checkout
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                <Paper sx={{ flex: 1, p: 3, bgcolor: colors.backgroundSecondary }} elevation={2}>
                    <Typography variant="h6" sx={{ mb: 2, color: colors.text }}>Billing details</Typography>

                    <TextField fullWidth label="Full name" value={name} onChange={(e) => setName(e.target.value)} sx={{ mb: 2 }} />
                    <TextField fullWidth label="Email" value={email} onChange={(e) => setEmail(e.target.value)} sx={{ mb: 2 }} />

                    {/* Shipping Address Selection */}
                    {hasShippingAddresses && (
                        <FormControl component="fieldset" sx={{ mb: 2, width: '100%' }}>
                            <FormLabel component="legend" sx={{ color: colors.text }}>Shipping Address</FormLabel>
                            <RadioGroup
                                value={useShippingAddress}
                                onChange={handleAddressTypeChange}
                            >
                                <FormControlLabel
                                    value="saved"
                                    control={<Radio sx={{ color: colors.primary }} />}
                                    label="Use saved address"
                                />
                                <FormControlLabel
                                    value="custom"
                                    control={<Radio sx={{ color: colors.primary }} />}
                                    label="Enter custom address"
                                />
                            </RadioGroup>
                        </FormControl>
                    )}

                    {hasShippingAddresses && useShippingAddress === 'saved' && (
                        <FormControl fullWidth sx={{ mb: 2 }}>
                            <InputLabel>Select Address</InputLabel>
                            <Select
                                value={selectedAddressId}
                                onChange={handleSavedAddressChange}
                                label="Select Address"
                            >
                                {userShippingAddresses.map((addr) => (
                                    <MenuItem key={addr._id} value={addr._id}>
                                        {addr.street} {addr.number}
                                        {addr.aptNumber && `, Apt ${addr.aptNumber}`}
                                        {', '}{addr.city}, {addr.country}
                                        {addr.isDefault && ' (Default)'}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    )}

                    <TextField
                        fullWidth
                        label="Address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        sx={{ mb: 2 }}
                        disabled={useShippingAddress === 'saved'}
                        helperText={useShippingAddress === 'saved' ? 'Address auto-filled from saved addresses' : ''}
                    />

                    <Divider sx={{ my: 2 }} />

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <img src="https://www.paypalobjects.com/webstatic/mktg/logo/pp_cc_mark_111x69.jpg" alt="PayPal" style={{ height: 34 }} />
                        <Button
                            variant="contained"
                            onClick={handlePayWithPayPal}
                            sx={{ bgcolor: colors.button, color: colors.backgroundSecondary, '&:hover': { bgcolor: colors.hoverOn } }}
                        >
                            Pay with PayPal
                        </Button>
                    </Box>
                </Paper>

                <Paper sx={{ width: 380, p: 2, bgcolor: colors.background }} elevation={2}>
                    <CartWindow cart={cart} />
                </Paper>
            </Box>
            <SnackbarNotification
                snackbar={snackbar}
                onClose={closeSnackbar}
            />
        </Box>
    );
}
