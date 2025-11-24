import React from "react";
import { Box, Typography } from "@mui/material";

export default function Dashboard() {
    return (
        <Box>
            <Typography variant="h4" component="h1" sx={{ fontWeight: "bold", mb: 3 }}>
                Dashboard
            </Typography>
            {/* Add dashboard content here */}
        </Box>
    );
}
