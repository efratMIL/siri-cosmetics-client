import React, { useEffect, useRef } from "react";
import { Box, Typography } from "@mui/material";
import ProductList from '../components/ProductList';
import { useCart } from '../hooks/useCart';
import { colors } from "../context/globals";

export default function Products() {
    const { saveCartToServer } = useCart() || {};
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
    
    return (
        <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: "bold", mb: 3, color: colors.secondary}}>
                Products
            </Typography>
            <ProductList />
        </Box>
    );
}
