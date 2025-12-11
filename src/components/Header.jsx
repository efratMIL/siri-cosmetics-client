import React from "react";
import { AppBar, Toolbar, Typography, Container, Box, Button, IconButton, Badge } from "@mui/material";
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EventNoteIcon from '@mui/icons-material/EventNote'; // ⬅️ new icon for admin appointments
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { colors } from "../context/globals";
import { useCart } from '../hooks/useCart';
import { useAuth } from "../context/AuthContext";

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    return (
        <AppBar
            position="sticky"
            elevation={3}
            sx={{
                bgcolor: colors.secondary,
                color: colors.secondary,
                py: 1,
                borderBottom: "1px solid",
                borderColor: colors.shadow,
            }}
        >
            <Container maxWidth="lg">
                <Toolbar disableGutters sx={{ display: "flex", justifyContent: "space-between" }}>

                    {/* Logo / Title */}
                    <Typography
                        component={RouterLink}
                        to="/"
                        variant="h5"
                        sx={{
                            color: colors.primary,
                            fontWeight: 800,
                            letterSpacing: "1px",
                            textDecoration: 'none',
                        }}
                    >
                        Siri Cosmetics
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                        {user ? (
                            <>
                                <Typography 
                                    component={RouterLink}
                                    to="/"
                                    sx={{ 
                                        color: colors.backgroundSecondary,
                                        textDecoration: 'none',
                                        cursor: 'pointer',
                                        '&:hover': { color: colors.primary },
                                    }}
                                >
                                    Hello, {user.name}
                                </Typography>
                                <Button
                                    component={RouterLink}
                                    to="/profile"
                                    variant="outlined"
                                    sx={{ textTransform: 'none' }}
                                >
                                    Profile
                                </Button>
                                <Button
                                    onClick={handleLogout}
                                    variant="contained"
                                    sx={{
                                        backgroundColor: colors.button,
                                        color: colors.backgroundSecondary,
                                        textTransform: 'none'
                                    }}
                                >
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    component={RouterLink}
                                    to="/login"
                                    variant="outlined"
                                    sx={{
                                        borderRadius: 4,
                                        px: 2,
                                        py: 0.8,
                                        textTransform: "none",
                                        color: colors.primary,
                                        borderColor: colors.shadow,
                                    }}
                                >
                                    Login
                                </Button>

                                <Button
                                    component={RouterLink}
                                    to="/register"
                                    variant="contained"
                                    sx={{
                                        backgroundColor: colors.button,
                                        color: colors.backgroundSecondary,
                                        borderRadius: 4,
                                        px: 3,
                                        py: 1,
                                        textTransform: "none",
                                        fontSize: "1rem",
                                        "&:hover": { backgroundColor: colors.hoverOn },
                                    }}
                                >
                                    Sign up
                                </Button>
                            </>
                        )}

                        {/* User appointment booking (all logged-in users) */}
                        {user && (
                            <IconButton 
                                component={RouterLink}
                                to="/bookappointment"
                                sx={{ color: colors.backgroundSecondary }}
                                title="Book / View My Appointments"
                            >
                                <CalendarMonthIcon />
                            </IconButton>
                        )}

                        {/* Admin appointments management (admins only) */}
                        {user?.admin && (
                            <IconButton
                                component={RouterLink}
                                to="/admin/appointments"
                                sx={{ color: colors.backgroundSecondary }}
                                title="Manage All Appointments"
                            >
                                <EventNoteIcon />
                            </IconButton>
                        )}

                        <Box sx={{ ml: 1 }}>
                            <CartButton />
                        </Box>
                    </Box>

                </Toolbar>
            </Container>
        </AppBar>
    );
};

export default Header;

function CartButton() {
    const cartContext = useCart();
    const totalQty = cartContext?.cart?.items?.reduce(
        (s, it) => s + (it.quantity || 0),
        0
    ) || 0;

    return (
        <IconButton
            component={RouterLink}
            to="/checkout"
            sx={{ color: colors.backgroundSecondary }}
        >
            <Badge badgeContent={totalQty}>
                <ShoppingCartIcon />
            </Badge>
        </IconButton>
    );
}
