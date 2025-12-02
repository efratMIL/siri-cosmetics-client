import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { colors, fonts } from "../context/globals";

const Home = () => {
    const navigate = useNavigate();
    return (
        <Box
            sx={{
                minHeight: "100vh",
                bgcolor: colors.background,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                textAlign: "center",
                px: 2,
            }}
        >
            <Typography
                variant="h3"
                sx={{
                    fontWeight: 900,
                    mb: 3,
                    fontSize: { xs: "2.2rem", md: "3.3rem" },
                    background: colors.gradiant,
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    letterSpacing: "1px",
                }}
            >
                Welcome to Siri Cosmetics
            </Typography>

            <Typography
                variant="h6"
                sx={{
                    maxWidth: "600px",
                    color: colors.text,
                    mb: 4,
                }}
            >
                Discover premium beauty products, curated with care and crafted to
                bring out your natural glow.
            </Typography>

            <Box sx={{ display: "flex", gap: 2 }}>
                <Button
                    component={Link}
                    to="/products"
                    variant="contained"
                    onClick={() => navigate("/products")}
                    aria-label="Shop Now"
                    sx={{
                        bgcolor: colors.button,
                        color: colors.backgroundSecondary,
                        px: 4,
                        py: 1.5,
                        borderRadius: "30px",
                        fontWeight: 600,
                        textTransform: "none",
                        ":hover": {
                            bgcolor: colors.hoverOn,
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
                        bgcolor: colors.button,
                        color: colors.backgroundSecondary,
                        px: 4,
                        py: 1.5,
                        borderRadius: "30px",
                        fontWeight: 600,
                        textTransform: "none",
                        ":hover": {
                            bgcolor: colors.hoverOn,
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