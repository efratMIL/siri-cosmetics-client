import React from 'react';
import { Box, Typography, Divider, List, ListItem, ListItemText, Avatar } from '@mui/material';
import { colors } from '../context/globals';

export default function CartWindow({ cart }) {
    const items = cart?.items || [];
    const total = items.reduce((sum, it) => sum + (it.product?.price || 0) * it.quantity, 0);

    return (
        <Box sx={{ width: '100%', maxWidth: 800, mx: 'auto', p: 2 }}>
            <Typography variant="h5" sx={{ mb: 2, color: colors.secondary, fontWeight: 'bold' }}>Cart</Typography>

            <List>
                {items.length === 0 && (
                    <ListItem>
                        <ListItemText primary="Your cart is empty" />
                    </ListItem>
                )}

                {items.map((it) => (
                    <ListItem key={it.product._id} alignItems="flex-start" sx={{ bgcolor: colors.backgroundSecondary, mb: 1, borderRadius: 2 }}>
                        <Avatar variant="rounded" src={it.product.imageUrl ? `http://localhost:8080/images/${it.product.imageUrl}` : undefined} sx={{ mr: 2 }} />
                        <ListItemText
                            primary={it.product.name}
                            secondary={
                                <>
                                    <Typography component="span" variant="body2" sx={{ color: colors.text }}>
                                        Quantity: {it.quantity}
                                    </Typography>
                                    <br />
                                    <Typography component="span" variant="body2" sx={{ color: colors.text }}>
                                        ₪{(it.product.price * it.quantity).toFixed(2)}
                                    </Typography>
                                </>
                            }
                        />
                    </ListItem>
                ))}
            </List>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: colors.text }}>Total</Typography>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: colors.secondary }}>₪{total.toFixed(2)}</Typography>
            </Box>
        </Box>
    );
}
