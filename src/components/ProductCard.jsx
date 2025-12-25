import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
    const navigate = useNavigate();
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
    
    return (
        <Grid item xs={12} sm={6} md={4} lg={3} onClick={handleProductClick}>
            <Card
                onClick={handleProductClick}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                sx={{
                    height: "100%",
                    width: "fit-content",
                    maxWidth: 300,
                    borderRadius: 3,
                    boxShadow: "3px " + colors.shadow,
                    display: "flex",
                    flexDirection: "column",
                    bgcolor: colors.backgroundSecondary,
                    cursor: 'pointer',
                    transition: 'transform 0.2s ease',
                    '&:hover': {
                        transform: 'translateY(-4px)',
                    },
                }}
            >
                <Box sx={{ height: "180px", display: "flex", alignItems: "center", justifyContent: "center", bgcolor: colors.background }}>
                    <CardMedia
                        component="img"
                        image={imageSrc}
                        alt={product.name}
                        onClick={handleProductClick}
                        sx={{ 
                            width: "100%",
                            maxWidth: "200px", 
                            maxHeight: "180px", 
                            objectFit: "contain", 
                            cursor: 'pointer' 
                        }}
                    />
                </Box>

                <CardContent sx={{ flexGrow: 1, color: colors.secondary }}>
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