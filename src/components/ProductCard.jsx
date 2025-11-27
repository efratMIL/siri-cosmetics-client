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
    Alert
} from "@mui/material";
import { Add, Remove } from "@mui/icons-material";
import { useCart } from '../hooks/useCart';

const ProductCard = ({ product, imageSrc }) => {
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
    
    return (
        <Grid item xs={12} sm={6} md={4} lg={3}>
            <Card
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                sx={{
                    height: "100%",
                    borderRadius: 3,
                    boxShadow: 3,
                    display: "flex",
                    flexDirection: "column",
                    position: "relative",
                }}
            >
                <CardMedia
                    component="img"
                    height="180"
                    image={imageSrc}
                    alt={product.name}
                    sx={{ objectFit: "cover", width: "100%" }}
                />

                <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                        {product.name}
                    </Typography>

                    <Typography
                        variant="body2"
                        sx={{ color: "text.secondary", mt: 1, mb: 2 }}
                    >
                        {product.description}
                    </Typography>

                    <Typography variant="h6" color="primary">
                        ₪{product.price.toFixed(2)}
                    </Typography>
                </CardContent>

                {/* Cart controls overlay */}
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
                    {quantity === 0 ? (
                        <Button
                            fullWidth
                            variant="contained"
                            color="primary"
                            sx={{ 
                                borderRadius: 2,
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
                                backgroundColor: "white",
                                padding: 1,
                                borderRadius: 2,
                                boxShadow: 2,
                            }}
                        >
                            <IconButton
                                color="primary"
                                onClick={() => removeItem(product._id)}
                                sx={{
                                    border: "1px solid",
                                    borderColor: "primary.main",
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
                                color="primary"
                                onClick={() => addItem(product)}
                                sx={{
                                    border: "1px solid",
                                    borderColor: "primary.main",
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