import React from "react";
import { Box, Button, Typography, Snackbar, Alert } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { colors, fonts } from "../context/globals";
import { useAuth } from "../context/AuthContext";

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

            <CallToAction />
        </Box>
    );
};

export default Home;

function CallToAction() {
    const navigate = useNavigate();
    const { user } = useAuth() || {};
    const [open, setOpen] = React.useState(false);

    function handleBook() {
        if (!user) {
            setOpen(true);
            navigate('/login');
            return;
        }
        navigate('/bookappointment');
    }

    return (
        <>
            <Box sx={{ display: 'flex', gap: 2 }}>
                <Button
                    component={Link}
                    to="/products"
                    variant="contained"
                    sx={{
                        bgcolor: colors.button,
                        color: colors.backgroundSecondary,
                        px: 4,
                        py: 1.5,
                        borderRadius: '30px',
                        fontWeight: 600,
                        textTransform: 'none',
                        ':hover': { bgcolor: colors.hoverOn },
                    }}
                >
                    Shop Now
                </Button>

                <Button
                    variant="contained"
                    component={Link}
                    to="/about"
                    sx={{
                        bgcolor: colors.button,
                        color: colors.backgroundSecondary,
                        px: 4,
                        py: 1.5,
                        borderRadius: '30px',
                        fontWeight: 600,
                        textTransform: 'none',
                        ':hover': { bgcolor: colors.hoverOn },
                    }}
                >
                    About Us
                </Button>

                <Button
                    variant="contained"
                    onClick={handleBook}
                    sx={{
                        bgcolor: colors.secondary,
                        color: colors.backgroundSecondary,
                        px: 3,
                        py: 1.5,
                        borderRadius: '30px',
                        fontWeight: 600,
                        textTransform: 'none',
                        ':hover': { bgcolor: colors.hoverOn },
                    }}
                >
                    Book Appointment
                </Button>
            </Box>

            <Snackbar open={open} autoHideDuration={3000} onClose={() => setOpen(false)}>
                <Alert onClose={() => setOpen(false)} severity="warning" sx={{ width: '100%' }}>
                    you need to login first
                </Alert>
            </Snackbar>
        </>
    );
}