import React, { useState } from 'react';
import { Box, Typography, Paper, TextField, Button, Divider } from '@mui/material';
import { useCart } from '../hooks/useCart';
import CartWindow from '../components/CartWindow';
import { colors } from '../context/globals';

export default function Payment() {
    const { cart } = useCart() || { cart: { items: [] } };
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const items = cart?.items || [];
    const total = items.reduce((sum, it) => sum + (it.product?.price || 0) * it.quantity, 0);

    function handlePayWithPayPal() {
        // Placeholder for real PayPal integration
        alert(`Simulated PayPal payment of ₪${total.toFixed(2)} for ${name || 'Customer'}`);
    }

    return (
        <Box sx={{ maxWidth: 1000, mx: 'auto', p: 3 }}>
            <Typography variant="h4" sx={{ mb: 2, color: colors.secondary, fontWeight: 'bold' }}>Checkout</Typography>

            <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                <Paper sx={{ flex: 1, p: 3, bgcolor: colors.backgroundSecondary }} elevation={2}>
                    <Typography variant="h6" sx={{ mb: 2, color: colors.text }}>Billing details</Typography>

                    <TextField fullWidth label="Full name" value={name} onChange={(e) => setName(e.target.value)} sx={{ mb: 2 }} />
                    <TextField fullWidth label="Email" value={email} onChange={(e) => setEmail(e.target.value)} sx={{ mb: 2 }} />
                    <TextField fullWidth label="Address" value={address} onChange={(e) => setAddress(e.target.value)} sx={{ mb: 2 }} />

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
        </Box>
    );
}
