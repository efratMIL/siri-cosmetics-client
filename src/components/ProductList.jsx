import React, { useState, useEffect } from "react";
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

export default function ProductList() {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchProducts = async () => {
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch("http://localhost:8080/api/products");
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
                            // נבנה את הכתובת המלאה של התמונה
                            const imageSrc = product.imageUrl
                                ? `http://localhost:8080/images/${product.imageUrl}`
                                : "https://via.placeholder.com/300x200?text=Cosmetics";

                            return (<ProductCard key={product._id} product={product} imageSrc={imageSrc} />);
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
