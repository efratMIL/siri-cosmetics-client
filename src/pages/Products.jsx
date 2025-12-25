import React, { useEffect, useRef, useState } from "react";
import { Box, Typography, Button } from "@mui/material";
import { Add } from "@mui/icons-material";
import ProductList from '../components/ProductList';
import AddProductDialog from '../components/AddProductDialog';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../context/AuthContext';
import { colors } from "../context/globals";

export default function Products() {
    const { saveCartToServer } = useCart() || {};
    const { user } = useAuth();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const saveCartRef = useRef(saveCartToServer);
    
    // Keep the ref updated with the latest function
    useEffect(() => {
        saveCartRef.current = saveCartToServer;
    }, [saveCartToServer]);
    
    // Save cart when leaving the products page (only runs on unmount)
    useEffect(() => {
        return () => {
            // Cleanup function runs when component unmounts (leaving the page)
            if (saveCartRef.current) {
                saveCartRef.current();
            }
        };
    }, []); // Empty dependency array - only runs on mount/unmount
    
    const handleProductAdded = () => {
        setRefreshKey(prev => prev + 1);
    };
    
    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" sx={{ fontWeight: "bold", color: colors.secondary}}>
                    Products
                </Typography>
                {user?.admin && (
                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => setDialogOpen(true)}
                        sx={{
                            bgcolor: colors.button,
                            color: colors.backgroundSecondary,
                            '&:hover': {
                                bgcolor: colors.secondary,
                            }
                        }}
                    >
                        Add Product
                    </Button>
                )}
            </Box>
            <ProductList key={refreshKey} />
            <AddProductDialog 
                open={dialogOpen} 
                onClose={() => setDialogOpen(false)}
                onSuccess={handleProductAdded}
            />
        </Box>
    );
}
