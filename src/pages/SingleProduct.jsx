import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Box,
    Container,
    Grid,
    Typography,
    Button,
    Alert,
    Chip,
    IconButton,
    Paper,
} from "@mui/material";
import { Add, Remove, ArrowBack, ShoppingCart } from "@mui/icons-material";
import { useCart } from "../hooks/useCart";
import { useLoadingSignal } from "../hooks/showLoadingSignale";
import { colors } from "../context/globals";
import { API_BASE_URL } from "../context/globals";

export default function SingleProduct() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addItem, removeItem, cart } = useCart();
    const { showLoading, hideLoading, LoadingComponent } = useLoadingSignal();
    const [product, setProduct] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                showLoading();
                const response = await fetch(`${API_BASE_URL}/api/products/${id}`);
                if (!response.ok) {
                    throw new Error('Product not found');
                }
                const data = await response.json();
                setProduct(data);
            } catch (err) {
                setError(err.message);
            } finally {
                hideLoading();
            }
        };

        fetchProduct();
    }, [id]);

    if (error || !product) {
        return (
            <Container sx={{ py: 4 }}>
                <Alert severity="error" sx={{ mb: 2 }}>{error || 'Product not found'}</Alert>
                <Button
                    variant="contained"
                    startIcon={<ArrowBack />}
                    onClick={() => navigate('/products')}
                    sx={{ bgcolor: colors.button, color: colors.backgroundSecondary }}
                >
                    Back to Products
                </Button>
            </Container>
        );
    }

    const cartItem = cart?.items?.find(item => item.product._id === product._id);
    const quantity = cartItem ? cartItem.quantity : 0;
    const imageSrc = `${API_BASE_URL}/${product.imageUrl}`;

    return (
        <>
            <LoadingComponent />
            <Container sx={{ py: 4 }}>
            <Button
                startIcon={<ArrowBack />}
                onClick={() => navigate('/products')}
                sx={{ mb: 3, color: colors.secondary }}
            >
            </Button>

            <Paper elevation={0} sx={{ p: 4, bgcolor: colors.backgroundSecondary, borderRadius: 3 }}>
                <Grid container spacing={4}>
                    {/* Product Image */}
                    <Grid item xs={12} md={6}>
                        <Box
                            component="img"
                            src={imageSrc}
                            alt={product.name}
                            sx={{
                                width: '100%',
                                maxHeight: '350px',
                                objectFit: 'contain',
                                borderRadius: 2,
                                boxShadow: '0 4px 12px ' + colors.shadow,
                            }}
                        />
                    </Grid>

                    {/* Product Details */}
                    <Grid item xs={12} md={6}>
                        <Box>
                            <Typography
                                variant="h3"
                                component="h1"
                                sx={{
                                    fontWeight: 'bold',
                                    mb: 2,
                                    color: colors.secondary,
                                }}
                            >
                                {product.name}
                            </Typography>

                            <Chip
                                label={product.category}
                                sx={{
                                    mb: 3,
                                    bgcolor: colors.primary,
                                    color: colors.button,
                                    fontWeight: 'bold',
                                }}
                            />

                            <Typography
                                variant="h4"
                                sx={{
                                    mb: 3,
                                    color: colors.button,
                                    fontWeight: 'bold',
                                }}
                            >
                                ₪{product.price.toFixed(2)}
                            </Typography>

                            <Typography
                                variant="body1"
                                sx={{
                                    mb: 4,
                                    color: colors.text,
                                    lineHeight: 1.8,
                                    fontSize: '1.1rem',
                                }}
                            >
                                {product.description}
                            </Typography>

                            {/* Stock Status */}
                            <Box sx={{ mb: 3 }}>
                                <Typography variant="body2" sx={{ color: colors.text }}>
                                    <strong>Stock:</strong>{' '}
                                    <span style={{ color: product.stock > 0 ? 'green' : 'red' }}>
                                        {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                                    </span>
                                </Typography>
                            </Box>

                            {/* Add to Cart Section */}
                            {product.stock > 0 && (
                                <Box>
                                    {quantity === 0 ? (
                                        <Button
                                            variant="contained"
                                            size="large"
                                            startIcon={<ShoppingCart />}
                                            onClick={() => addItem(product)}
                                            sx={{
                                                bgcolor: colors.button,
                                                color: colors.backgroundSecondary,
                                                py: 1.5,
                                                px: 4,
                                                borderRadius: 2,
                                                fontSize: '1.1rem',
                                                '&:hover': {
                                                    bgcolor: colors.secondary,
                                                },
                                            }}
                                        >
                                            Add to Cart
                                        </Button>
                                    ) : (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 2,
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 2,
                                                    backgroundColor: colors.button,
                                                    color: colors.backgroundSecondary,
                                                    padding: 1,
                                                    borderRadius: 2,
                                                }}
                                            >
                                                <IconButton
                                                    onClick={() => removeItem(product._id)}
                                                    sx={{
                                                        border: '1px solid',
                                                        color: colors.backgroundSecondary,
                                                        borderColor: colors.shadow,
                                                    }}
                                                >
                                                    <Remove />
                                                </IconButton>
                                                <Typography
                                                    variant="h5"
                                                    sx={{
                                                        minWidth: '50px',
                                                        textAlign: 'center',
                                                        fontWeight: 'bold',
                                                    }}
                                                >
                                                    {quantity}
                                                </Typography>
                                                <IconButton
                                                    onClick={() => addItem(product)}
                                                    sx={{
                                                        border: '1px solid',
                                                        color: colors.backgroundSecondary,
                                                        borderColor: colors.shadow,
                                                    }}
                                                >
                                                    <Add />
                                                </IconButton>
                                            </Box>
                                            <Typography sx={{ color: colors.text }}>
                                                in cart
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            )}
                        </Box>
                    </Grid>
                </Grid>
            </Paper>
        </Container>
        </>
    );
}
