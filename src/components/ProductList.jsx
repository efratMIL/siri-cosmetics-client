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
import ProductCard from "./ProductCard";
import { colors } from "../context/globals";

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

                            return (<ProductCard key={product._id} product={product} imageSrc={imageSrc} />);
                        })
                    ) : (
                        <Grid item xs={12}>
                            <Box
                                sx={{
                                    p: 6,
                                    textAlign: "center",
                                    borderRadius: 3,
                                    border: "1px dashed " + colors.shadow,
                                    backgroundColor: colors.backgroundSecondary,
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
