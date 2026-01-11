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
import { colors } from "../context/globals";
import { useNavigate } from "react-router-dom";
import { useLoadingSignal } from "../hooks/showLoadingSignale";

import { API_BASE_URL } from "../context/globals";

export default function ProductList() {
    const [products, setProducts] = useState([]);
    const [error, setError] = useState(null);
    const { showLoading, hideLoading, LoadingComponent } = useLoadingSignal();
    const navigate = useNavigate();

    const fetchProducts = async () => {
        showLoading();
        setError(null);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API_BASE_URL}/api/products`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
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
            if(err.message === "Invalid or expired token") {
                setError("הסשן פג תוקף. אנא התחבר מחדש.");
                navigate.to('/login');
            }
            console.error("Error fetching products:", err);
            setError(err.message);
        } finally {
            hideLoading();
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

            <Grid container spacing={3}>
                {products.map((product) => {
                    // נבנה את הכתובת המלאה של התמונה
                    const imageSrc = product.imageUrl
                        ? `${API_BASE_URL}/${product.imageUrl}`
                        : "https://via.placeholder.com/300x300?text=Product";
                    return (
                        <ProductCard 
                            key={product._id} 
                            product={product} 
                            imageSrc={imageSrc}
                            onProductUpdated={fetchProducts}
                        />
                    );
                })}
            </Grid>
            <LoadingComponent />
        </Box>
    );
}
