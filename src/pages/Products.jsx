import React from "react";
import { Box, Typography } from "@mui/material";
import ProductList from '../components/ProductList';

export default function Products() {
    return (
        <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: "bold", mb: 3 }}>
                Products
            </Typography>
            <ProductList />
        </Box>
    );
}
