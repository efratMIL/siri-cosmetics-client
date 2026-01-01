import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Typography,
    Grid,
    Box
} from '@mui/material';
import { CreditCard } from '@mui/icons-material';
import { colors, API_BASE_URL } from '../context/globals';

export default function CreditCardDialog({ 
    open, 
    onClose, 
    items, 
    billingDetails, 
    total,
    onSuccess,
    onError 
}) {
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cvv, setCvv] = useState('');

    const formatCardNumber = (value) => {
        const cleaned = value.replace(/\s/g, '');
        const limited = cleaned.slice(0, 16);
        const formatted = limited.match(/.{1,4}/g)?.join(' ') || limited;
        return formatted;
    };

    const handleCardNumberChange = (e) => {
        const value = e.target.value.replace(/[^0-9]/g, '');
        setCardNumber(formatCardNumber(value));
    };

    const handleExpiryDateChange = (e) => {
        let value = e.target.value.replace(/[^0-9]/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        setExpiryDate(value.slice(0, 5));
    };

    const handleCvvChange = (e) => {
        const value = e.target.value.replace(/[^0-9]/g, '');
        setCvv(value.slice(0, 4));
    };

    const handlePayWithCreditCard = async () => {
        // Validate credit card fields
        if (!cardNumber || !cardHolder || !expiryDate || !cvv) {
            onError("Please fill in all credit card details");
            return;
        }

        if (cardNumber.replace(/\s/g, '').length !== 16) {
            onError("Card number must be 16 digits");
            return;
        }

        if (cvv.length !== 3 && cvv.length !== 4) {
            onError("CVV must be 3 or 4 digits");
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/api/orders/checkout`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({
                    items: items,
                    billingDetails: billingDetails,
                    paymentMethod: 'credit_card',
                    payment: {
                        //the card number is sent as a continuous string without spaces
                        cardNumber: cardNumber.replace(/\s/g, ''),
                        cardHolder,
                        expiryDate,
                        cvv,
                        transactionId: 'txn_' + Date.now() // Simulated transaction ID
                    }
                }),
            });

            if (!response.ok) {
                const err = await response.json().catch(() => ({}));
                throw new Error(err.message || "Error while creating order");
            }

            const data = await response.json();
            console.log("ORDER CREATED:", data.order);
            
            // Clear credit card fields
            setCardNumber('');
            setCardHolder('');
            setExpiryDate('');
            setCvv('');
            
            onSuccess("Order created successfully! Payment processed.");
            onClose();
        } catch (err) {
            console.error(err);
            onError(err.message || "Error during payment");
        }
    };

    const handleClose = () => {
        // Clear fields when closing
        setCardNumber('');
        setCardHolder('');
        setExpiryDate('');
        setCvv('');
        onClose();
    };

    return (
        <Dialog 
            open={open} 
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle sx={{ bgcolor: colors.backgroundSecondary, color: colors.text }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CreditCard />
                    <Typography variant="h6">Credit Card Payment</Typography>
                </Box>
            </DialogTitle>
            <DialogContent sx={{ bgcolor: colors.backgroundSecondary, pt: 3 }}>
                <Grid container spacing={2}>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Card Number"
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                            placeholder="1234 5678 9012 3456"
                            inputProps={{ maxLength: 19 }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <TextField
                            fullWidth
                            label="Cardholder Name"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value)}
                            placeholder="John Doe"
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label="Expiry Date"
                            value={expiryDate}
                            onChange={handleExpiryDateChange}
                            placeholder="MM/YY"
                            inputProps={{ maxLength: 5 }}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            fullWidth
                            label="CVV"
                            value={cvv}
                            onChange={handleCvvChange}
                            placeholder="123"
                            type="password"
                            inputProps={{ maxLength: 4 }}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <Typography variant="body2" color="text.secondary">
                            Total Amount: ₪{total.toFixed(2)}
                        </Typography>
                    </Grid>
                </Grid>
            </DialogContent>
            <DialogActions sx={{ bgcolor: colors.backgroundSecondary, p: 2 }}>
                <Button onClick={handleClose} sx={{ color: colors.text }}>
                    Cancel
                </Button>
                <Button 
                    onClick={handlePayWithCreditCard} 
                    variant="contained"
                    sx={{ bgcolor: colors.primary, '&:hover': { bgcolor: colors.secondary } }}
                >
                    Pay ₪{total.toFixed(2)}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
