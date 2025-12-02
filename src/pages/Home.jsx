import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";

const Home = () => {
    const navigate = useNavigate();
    return (
        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: "#ffe4f3",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                px: 2,
                fontFamily: "Rounded Mplus 1c",
            }}
        >
            <Typography
                variant="h3"
                sx={{
                    fontWeight: 900,
                    mb: 3,
                    fontSize: { xs: "2.2rem", md: "3.3rem" },
                    background: "linear-gradient(90deg, #ff8abf, #ffb6d9)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    letterSpacing: "1px",
                    fontFamily: "Rounded Mplus 1c",
                }}
            >
                Welcome to Siri Cosmetics
            </Typography>

            <Typography
                variant="h6"
                sx={{
                    maxWidth: "600px",
                    color: "#5a5a5a",
                    mb: 4,
                    fontFamily: "Rounded Mplus 1c",
                }}
            >
                Discover premium beauty products, curated with care and crafted to
                bring out your natural glow.
            </Typography>

            <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                    variant="contained"
                    onClick={() => navigate("/products")}
                    aria-label="Shop Now"
                    sx={{
                        bgcolor: "black",
                        px: 4,
                        py: 1.5,
                        borderRadius: "30px",
                        fontFamily: "Rounded Mplus 1c",
                        fontWeight: 600,
                        textTransform: "none",
                        ":hover": {
                            bgcolor: "#333",
                        },
                    }}
                >
                    Shop Now
                </Button>

                <Button
                    variant="contained"
                    onClick={() => navigate("/profile")}
                    aria-label="About Us"
                    sx={{
                        bgcolor: "black",
                        px: 4,
                        py: 1.5,
                        borderRadius: "30px",
                        fontFamily: "Rounded Mplus 1c",
                        fontWeight: 600,
                        textTransform: "none",
                        ":hover": {
                            bgcolor: "#333",
                        },
                    }}
                >
                    About Us
                </Button>
            </Box>
        </Box>
    );
};

export default Home;