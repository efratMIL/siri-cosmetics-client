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
    Alert
} from "@mui/material";
import { Add, Remove } from "@mui/icons-material";
import { useCart } from '../hooks/useCart';
import { colors } from "../context/globals";

const ProductCard = ({ product, imageSrc }) => {
    const navigate = useNavigate();
    const cartContext = useCart();
    const [isHovered, setIsHovered] = useState(false);
    
    // Check if cart context is available
    if (!cartContext) {
        return null;
    }
    
    const {addItem, removeItem, cart} = cartContext;
    
    // Check if product is in cart and get quantity - derive from cart state, don't use local state
    const cartItem = cart?.items?.find(item => item.product._id === product._id);
    const quantity = cartItem ? cartItem.quantity : 0;

    function handleProductClick() {
        navigate(`/products/${product._id}`);
    }
    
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
                </CardContent>

                {/* Cart controls overlay at bottom */}
                <Box
                    sx={{
                        position: "absolute",
                        bottom: 16,
                        left: 16,
                        right: 16,
                        opacity: isHovered ? 1 : 0,
                        transition: "opacity 0.3s ease",
                        pointerEvents: isHovered ? "auto" : "none",
                    }}
                >
                    {product.inStock === 0 ? (
                        <Box
                            sx={{
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                backgroundColor: colors.backgroundSecondary,
                                color: "red",
                                padding: 1.5,
                                borderRadius: 2,
                            }}
                        >
                            <Typography variant="h6" fontWeight="bold">
                                Out of Stock
                            </Typography>
                        </Box>
                    ) : quantity === 0 ? (
                        <Button
                            fullWidth
                            variant="contained"
                            sx={{ 
                                borderRadius: 2,
                                bgcolor: colors.button,
                                color: colors.backgroundSecondary
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                addItem(product);
                            }}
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
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeItem(product._id);
                                }}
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
                                onClick={(e) => {
                                    e.stopPropagation();
                                    addItem(product);
                                }}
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
            </Card>
        </Grid>
    );
};

export default ProductCard;