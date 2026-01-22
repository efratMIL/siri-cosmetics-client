import React, { useState, useEffect } from "react";
import {
    Box,
    Grid,
    Typography,
    Alert,
    TextField,
    InputAdornment
} from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import ProductCard from "./ProductCard";
import { useLoadingSignal } from "../hooks/showLoadingSignale";
import { API_BASE_URL } from "../context/globals";
import { useNavigate } from "react-router-dom";

export default function ProductList() {
    const [products, setProducts] = useState([]);
    const [error, setError] = useState(null);
    
    // מצב לחיפוש מאוחד
    const [searchQuery, setSearchQuery] = useState("");
    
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
                navigate('/login');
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

    // לוגיקת סינון: מחפש בשם או בקטגוריה
    const filteredProducts = products.filter((product) => {
        const query = searchQuery.toLowerCase();
        return (
            product.name?.toLowerCase().includes(query) || 
            product.category?.toLowerCase().includes(query)
        );
    });

    return (
        <Box maxWidth="lg" sx={{ mx: "auto", p: 4 }}>
            
            {/* שורת כותרת וחיפוש מעוצב */}
            <Box sx={{ 
                mb: 4, 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 2 
            }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
                    המוצרים שלנו
                </Typography>

                <TextField
                    variant="outlined"
                    size="small"
                    placeholder="חיפוש שם או קטגוריה..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{ 
                        width: '100%', 
                        maxWidth: '280px', 
                        backgroundColor: '#fff',
                        '& .MuiOutlinedInput-root': {
                            borderRadius: '50px', // עיצוב מעוגל וקומפקטי
                        }
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize="small" color="action" />
                            </InputAdornment>
                        ),
                    }}
                />
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    שגיאה: {error}
                </Alert>
            )}

            <Grid container spacing={3}>
                {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => {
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
                    })
                ) : (
                    <Grid item xs={12}>
                        <Box sx={{ textAlign: 'center', py: 10 }}>
                            <Typography variant="h6" color="textSecondary">
                                לא נמצאו מוצרים התואמים לחיפוש "{searchQuery}"
                            </Typography>
                        </Box>
                    </Grid>
                )}
            </Grid>
            <LoadingComponent />
        </Box>
    );
}