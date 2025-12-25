import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Card,
    CardContent,
    Grid,
    Chip,
    Divider,
    Alert
} from "@mui/material";
import { colors, API_BASE_URL } from "../context/globals";
import { useAuth } from "../context/AuthContext";
import { useLoadingSignal } from "../hooks/showLoadingSignale";

export default function OrderHistory() {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [error, setError] = useState(null);
    const { showLoading, hideLoading, LoadingComponent } = useLoadingSignal();

    const fetchOrders = async () => {
        if (!user) return;

        showLoading();
        setError(null);

        try {
            const response = await fetch(`${API_BASE_URL}/api/orders`, {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            setOrders(data.data || data || []);
        } catch (err) {
            console.error("Error fetching orders:", err);
            setError(err.message);
        } finally {
            hideLoading();
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [user]);

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
            case 'paid':
                return 'success';
            case 'pending':
            case 'processing':
                return 'warning';
            case 'cancelled':
                return 'error';
            default:
                return 'default';
        }
    };

    return (
        <Box sx={{ maxWidth: 'lg', mx: 'auto', p: 4 }}>
            <Typography
                variant="h4"
                component="h1"
                sx={{
                    fontWeight: "bold",
                    mb: 4,
                    color: colors.secondary,
                    textAlign: 'center'
                }}
            >
                Order History
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    Error loading orders: {error}
                </Alert>
            )}

            {!error && orders.length === 0 && (
                <Typography variant="body1" sx={{ textAlign: 'center', color: colors.text }}>
                    No orders found.
                </Typography>
            )}

            <Grid container spacing={3}>
                {orders.map((order) => (
                    <Grid item xs={12} key={order._id}>
                        <Card sx={{
                            bgcolor: colors.backgroundSecondary,
                            boxShadow: 2,
                            '&:hover': { boxShadow: 4 }
                        }}>
                            <CardContent>
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                    <Typography variant="h6" sx={{ color: colors.primary }}>
                                        Order #{order._id?.slice(-8) || 'N/A'}
                                    </Typography>
                                    <Chip
                                        label={order.paymentStatus || order.status || 'Unknown'}
                                        color={getStatusColor(order.paymentStatus || order.status)}
                                        size="small"
                                    />
                                </Box>

                                <Typography variant="body2" sx={{ mb: 1, color: colors.text }}>
                                    Date: {formatDate(order.createdAt || order.date)}
                                </Typography>

                                {order.billingDetails && (
                                    <Typography variant="body2" sx={{ mb: 2, color: colors.text }}>
                                        Billing: {order.billingDetails.name} - {order.billingDetails.email}
                                    </Typography>
                                )}

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="subtitle1" sx={{ mb: 1, color: colors.secondary }}>
                                    Items:
                                </Typography>

                                {order.items?.map((item, index) => (
                                    <Box key={index} sx={{ mb: 1, pl: 2 }}>
                                        <Typography variant="body2">
                                            {item.name || 'Unknown Product'} x{item.quantity}
                                            {item.price && (
                                                <span style={{ color: colors.primary, marginLeft: '8px' }}>
                                                    ${(item.price * item.quantity).toFixed(2)}
                                                </span>
                                            )}
                                        </Typography>
                                    </Box>
                                ))}

                                {order.totalAmount && (
                                    <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid ${colors.shadow}` }}>
                                        <Typography variant="h6" sx={{ color: colors.primary, textAlign: 'right' }}>
                                            Total: ${order.totalAmount.toFixed(2)}
                                        </Typography>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <LoadingComponent />
        </Box>
    );
}