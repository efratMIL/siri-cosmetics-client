import React from "react";
import { Link } from "react-router-dom";
import { Box, Typography, Button, Stack } from "@mui/material";

export default function Home() {
    return (
        <Box sx={{ textAlign: "center", py: 10 }}>
            <Typography variant="h3" component="h1" sx={{ fontWeight: "bold", color: "grey.800", mb: 3 }}>
                Welcome to Siri Cosmetics
            </Typography>

            <Typography variant="h6" sx={{ color: "grey.600", mb: 5 }}>
                Book treatments, shop products, and chat with our AI beauty expert.
            </Typography>

            <Stack direction="row" spacing={2} sx={{ justifyContent: "center" }}>
                <Button 
                    component={Link} 
                    to="/register" 
                    variant="contained" 
                    size="large"
                >
                    Register
                </Button>

                <Button 
                    component={Link} 
                    to="/login" 
                    variant="contained" 
                    color="secondary"
                    size="large"
                >
                    Login
                </Button>
            </Stack>
        </Box>
    );
}
