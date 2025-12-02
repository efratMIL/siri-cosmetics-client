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

   async function handlePayWithPayPal() {
    try {
        if (!items.length) {
            alert("העגלה ריקה");
            return;
        }

        const response = await fetch("http://localhost:8080/api/orders/checkout", {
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
        alert(`ההזמנה נוצרה בהצלחה! סכום: ₪${data.order.totalAmount}`);

        // פה אפשר לרוקן עגלה / לנווט למסך תודה
        // navigate("/thank-you");
    } catch (err) {
        console.error(err);
        alert(err.message);
    }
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
