import React from "react";
import { useParams } from "react-router-dom";
import { Box, Typography } from "@mui/material";

export default function SingleProduct() {
    const { id } = useParams();
    
    return (
        <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: "bold", mb: 3 }}>
                Product {id}
            </Typography>
            {/* Add single product details here */}
        </Box>
    );
}
