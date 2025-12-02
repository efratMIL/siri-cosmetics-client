import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../context/globals";
import {
    Box,
    Grid,
    Card,
    CardContent,
    CardActions,
    CardMedia,
    Typography,
    Button,
    CircularProgress,
    Alert
} from "@mui/material";

export default function ProductList() {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchProducts = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch(`${API_BASE_URL}/api/products`, {
                // include credentials if your API requires cookies/auth
                credentials: "include",
            });
            if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
            const data = await res.json();

            // נוודא שאנחנו משתמשים במערך products מהשרת
            if (Array.isArray(data)) {
                setProducts(data);
            } else if (Array.isArray(data.data)) {
                setProducts(data.data);
            } else {
                setProducts([]);
            }
        } catch (err) {
            console.error("Error fetching products:", err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    return (
        <Box maxWidth="lg" sx={{ mx: "auto", p: 4 }}>
            <Box sx={{ mb: 4, borderBottom: "1px solid #ddd", pb: 2 }}>
                <Typography variant="h4" fontWeight="bold">
                    מוצרים זמינים
                </Typography>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    שגיאה: {error}
                </Alert>
            )}

            {isLoading ? (
                <Box sx={{ textAlign: "center", mt: 5 }}>
                    <CircularProgress />
                    <Typography sx={{ mt: 2 }}>טוען נתונים...</Typography>
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {products.length > 0 ? (
                        products.map((product) => {
                            // build image URL: if product.imageUrl is already a full URL, use it;
                            // otherwise assume it's a stored filename and serve from server images path
                            let imageSrc = "https://via.placeholder.com/300x200?text=Cosmetics";
                            if (product.imageUrl) {
                                if (typeof product.imageUrl === "string" && product.imageUrl.startsWith("http")) {
                                    imageSrc = product.imageUrl;
                                } else {
                                    imageSrc = `${API_BASE_URL}/images/${product.imageUrl}`;
                                }
                            }

                            return (
                                <Grid key={product._id} xs={12} sm={6} md={4} lg={3}>
                                    <Card
                                        sx={{
                                            height: "100%",
                                            borderRadius: 3,
                                            boxShadow: 3,
                                            display: "flex",
                                            flexDirection: "column"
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

                                        <CardActions sx={{ p: 2 }}>
                                            <Button
                                                fullWidth
                                                variant="contained"
                                                color="primary"
                                                sx={{ borderRadius: 2 }}
                                            >
                                                הוסף לעגלה
                                            </Button>
                                        </CardActions>
                                    </Card>
                                </Grid>
                            );
                        })
                    ) : (
                        <Grid item xs={12}>
                            <Box
                                sx={{
                                    p: 6,
                                    textAlign: "center",
                                    borderRadius: 3,
                                    border: "1px dashed #bbb",
                                    backgroundColor: "#fafafa"
                                }}
                            >
                                <Typography variant="h6" color="text.secondary">
                                    אין מוצרים להצגה
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                </Grid>
            )}
        </Box>
    );
}
