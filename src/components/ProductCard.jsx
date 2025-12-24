import React, { useState } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    CardActions,
    CardMedia,
    Typography,
    Button,
    IconButton,
    CircularProgress,
    Alert,
    TextField,
    InputAdornment
} from "@mui/material";
import { Add, Remove, Edit, Save, Cancel } from "@mui/icons-material";
import { useCart } from '../hooks/useCart';
import { useAuth } from '../context/AuthContext';
import { colors } from "../context/globals";

const ProductCard = ({ product, imageSrc }) => {
    const cartContext = useCart();
    const { user, token } = useAuth();
    const [isHovered, setIsHovered] = useState(false);
    const [isEditingStock, setIsEditingStock] = useState(false);
    const [stockValue, setStockValue] = useState(product.inStock || 0);
    const [updatingStock, setUpdatingStock] = useState(false);
    const [stockError, setStockError] = useState(null);
    
    // Check if cart context is available
    if (!cartContext) {
        return null;
    }
    
    const {addItem, removeItem, cart} = cartContext;
    
    // Check if product is in cart and get quantity - derive from cart state, don't use local state
    const cartItem = cart?.items?.find(item => item.product._id === product._id);
    const quantity = cartItem ? cartItem.quantity : 0;

    const handleUpdateStock = async () => {
        if (stockValue < 0) {
            setStockError("Stock cannot be negative");
            return;
        }

        setUpdatingStock(true);
        setStockError(null);

        try {
            const response = await fetch(`http://localhost:8080/api/products/${product._id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ inStock: stockValue })
            });

            if (!response.ok) {
                throw new Error('Failed to update stock');
            }

            const updatedProduct = await response.json();
            // Update the product prop somehow - for now, just close edit mode
            setIsEditingStock(false);
            // You might want to trigger a refresh of the product list here
            window.location.reload(); // Simple refresh for now
        } catch (error) {
            setStockError(error.message);
        } finally {
            setUpdatingStock(false);
        }
    };
    
    return (
        <Grid item xs={12} sm={6} md={4} lg={3}>
            <Card
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                sx={{
                    height: "100%",
                    minHeight: "400px",
                    borderRadius: 3,
                    boxShadow: "3px " + colors.shadow,
                    display: "flex",
                    flexDirection: "column",
                    bgcolor: colors.backgroundSecondary,
                }}
            >
                <CardMedia
                    component="img"
                    height="180"
                    image={imageSrc}
                    alt={product.name}
                    sx={{ objectFit: "cover", width: "100%" }}
                />

                <CardContent sx={{ flexGrow: 1, color: colors.secondary, display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ flexGrow: 1 }}>
                        <Typography variant="h6" fontWeight="bold">
                            {product.name}
                        </Typography>

                        <Typography
                            variant="body2"
                            sx={{ color: colors.text, mt: 1, mb: 2 }}
                        >
                            {product.description}
                        </Typography>

                        <Typography variant="h6" color={colors.text}>
                            ₪{product.price.toFixed(2)}
                        </Typography>

                        {/* Stock status for all users */}
                        <Typography 
                            variant="body2" 
                            sx={{ 
                                color: (product.inStock || 0) <= 0 ? 'error.main' : 
                                       (product.inStock || 0) <= 5 ? 'warning.main' : 
                                       'success.main',
                                fontWeight: 'bold',
                                mt: 1
                            }}
                        >
                            {(product.inStock || 0) <= 0 ? 'Out of Stock' : 
                             (product.inStock || 0) <= 5 ? `Only ${product.inStock} left!` : 
                             'In Stock'}
                        </Typography>

                        {/* Stock information for admins */}
                        {user?.admin && (
                            <Box sx={{ mt: 2 }}>
                                {isEditingStock ? (
                                    <Box>
                                        <TextField
                                            label="Stock"
                                            type="number"
                                            value={stockValue}
                                            onChange={(e) => setStockValue(parseInt(e.target.value) || 0)}
                                            size="small"
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            size="small"
                                                            onClick={handleUpdateStock}
                                                            disabled={updatingStock}
                                                            color="primary"
                                                        >
                                                            {updatingStock ? <CircularProgress size={16} /> : <Save />}
                                                        </IconButton>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => {
                                                                setIsEditingStock(false);
                                                                setStockValue(product.inStock || 0);
                                                                setStockError(null);
                                                            }}
                                                            color="secondary"
                                                        >
                                                            <Cancel />
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                            sx={{ width: '100%' }}
                                        />
                                        {stockError && (
                                            <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                                                {stockError}
                                            </Typography>
                                        )}
                                    </Box>
                                ) : (
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                        <Typography variant="body2" sx={{ color: colors.text }}>
                                            Stock: {product.inStock || 0}
                                        </Typography>
                                        <IconButton
                                            size="small"
                                            onClick={() => setIsEditingStock(true)}
                                            sx={{ color: colors.text }}
                                        >
                                            <Edit fontSize="small" />
                                        </IconButton>
                                    </Box>
                                )}
                            </Box>
                        )}
                    </Box>

                    {/* Cart controls at bottom of content */}
                    <Box
                        sx={{
                            mt: 2,
                            opacity: isHovered ? 1 : 0,
                            transition: "opacity 0.3s ease",
                            pointerEvents: isHovered ? "auto" : "none",
                        }}
                    >
                        {(product.inStock <= 0) ? (
                            <Typography
                                variant="body2"
                                sx={{
                                    textAlign: 'center',
                                    color: 'error.main',
                                    fontWeight: 'bold'
                                }}
                            >
                                Out of Stock
                            </Typography>
                        ) : quantity === 0 ? (
                            <Button
                                fullWidth
                                variant="contained"
                                sx={{ 
                                    borderRadius: 2,
                                    bgcolor: colors.button,
                                    color: colors.backgroundSecondary
                                }}
                                onClick={() => addItem(product)}
                            >
                                add to cart
                            </Button>
                        ) : (
                            <Box
                                sx={{
                                    width: "100%",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 1,
                                    backgroundColor: colors.button,
                                    color: colors.backgroundSecondary,
                                    padding: 1,
                                    borderRadius: 2,
                                    boxShadow: "2px " + colors.shadow,
                                }}
                            >
                                <IconButton
                                    color={colors.secondary}
                                    onClick={() => removeItem(product._id)}
                                    sx={{
                                        border: "1px solid",
                                        color: colors.backgroundSecondary,
                                        borderColor: colors.shadow,
                                    }}
                                >
                                    <Remove />
                                </IconButton>
                                <Typography
                                    variant="h6"
                                    sx={{
                                        minWidth: "40px",
                                        textAlign: "center",
                                        fontWeight: "bold",
                                    }}
                                >
                                    {quantity}
                                </Typography>
                                <IconButton
                                    color={colors.secondary}
                                    onClick={() => addItem(product)}
                                    disabled={quantity >= (product.inStock || 0)}
                                    sx={{
                                        border: "1px solid",
                                        color: colors.backgroundSecondary,
                                        borderColor: colors.shadow,
                                    }}
                                >
                                    <Add />
                                </IconButton>
                            </Box>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </Grid>
    );
};

export default ProductCard;