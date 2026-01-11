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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    CircularProgress,
} from "@mui/material";
import { Add, Remove, ArrowBack, ShoppingCart, Edit, Delete } from "@mui/icons-material";
import { useCart } from "../hooks/useCart";
import { useAuth } from "../context/AuthContext";
import { useLoadingSignal } from "../hooks/showLoadingSignale";
import EditProductDialog from "../components/EditProductDialog";
import { colors } from "../context/globals";
import { API_BASE_URL } from "../context/globals";
import { useSnackbar } from "../hooks/useSnackbar";
import SnackbarNotification from "../components/SnackbarNotification";

export default function SingleProduct() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addItem, removeItem, cart } = useCart();
    const { user } = useAuth();
    const { showLoading, hideLoading, LoadingComponent } = useLoadingSignal();
    const [product, setProduct] = useState(null);
    const [error, setError] = useState(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                showLoading();
                const token = localStorage.getItem('token');
                const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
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

    const handleDeleteProduct = async () => {
        try {
            setDeleting(true);
            const token = localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                showSnackbar(err.message || "Failed to delete product", "error");
                return;
            }
            showSnackbar("Product deleted successfully", "success");
            navigate('/products');
        } catch (err) {
            console.error("Error deleting product:", err);
            showSnackbar("Error deleting product", "error");
        } finally {
            setDeleting(false);
        }
    };

    const handleProductUpdated = async () => {
        try {
            showLoading();
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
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
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Button
                    startIcon={<ArrowBack />}
                    onClick={() => navigate('/products')}
                    sx={{ color: colors.secondary }}
                >
                    Back to Products
                </Button>
                {user?.admin && (
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                            variant="outlined"
                            startIcon={<Edit />}
                            onClick={() => setEditDialogOpen(true)}
                            sx={{
                                borderColor: colors.secondary,
                                color: colors.secondary,
                                '&:hover': {
                                    borderColor: colors.primary,
                                    bgcolor: colors.background,
                                },
                            }}
                        >
                            Edit
                        </Button>
                        <Button
                            variant="outlined"
                            startIcon={<Delete />}
                            onClick={() => setDeleteDialogOpen(true)}
                            sx={{
                                borderColor: 'error.main',
                                color: 'error.main',
                                '&:hover': {
                                    borderColor: 'error.dark',
                                    bgcolor: 'error.light',
                                },
                            }}
                        >
                            Delete
                        </Button>
                    </Box>
                )}
            </Box>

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
                                    <span
                                        data-testid="stock-value"
                                        style={{ color: (product.inStock || 0) > 0 ? 'green' : 'red' }}
                                    >
                                        {(product.inStock || 0) > 0 ? `${product.inStock} available` : 'Out of stock'}
                                    </span>
                                </Typography>
                            </Box>

                            {/* Add to Cart Section */}
                            {(product.inStock || 0) > 0 && (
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

            {/* Edit Product Dialog */}
            <EditProductDialog
                open={editDialogOpen}
                onClose={() => setEditDialogOpen(false)}
                product={product}
                onSuccess={handleProductUpdated}
            />

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
                <DialogTitle sx={{ bgcolor: colors.backgroundSecondary, color: colors.secondary }}>
                    Delete Product
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <Typography>
                        Are you sure you want to delete "{product?.name}"? This action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setDeleteDialogOpen(false)} sx={{ color: colors.text }}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteProduct}
                        variant="contained"
                        color="error"
                        disabled={deleting}
                    >
                        {deleting ? <CircularProgress size={20} /> : "Delete"}
                    </Button>
                    <SnackbarNotification snackbar={snackbar} onClose={closeSnackbar} />
                </DialogActions>

            </Dialog>
        </Container>
        </>
    );
}
