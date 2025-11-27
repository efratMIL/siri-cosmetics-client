import React from "react";
import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { colors } from "../context/globals";

const Home = () => {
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
                fontFamily: "Rounded Mplus 1c",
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
                    fontFamily: "Rounded Mplus 1c",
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
                    fontFamily: "Rounded Mplus 1c",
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
                    sx={{
                        bgcolor: colors.button,
                        px: 4,
                        py: 1.5,
                        borderRadius: "30px",
                        fontFamily: "Rounded Mplus 1c",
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
                    sx={{
                        bgcolor: colors.button,
                        px: 4,
                        py: 1.5,
                        borderRadius: "30px",
                        fontFamily: "Rounded Mplus 1c",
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