import React from "react";
import { AppBar, Toolbar, Typography, Container, Box, Button } from "@mui/material";
import { Link as RouterLink, useNavigate } from "react-router-dom";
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
                bgcolor: "grey.100",
                color: "grey.900",
                py: 1,
                borderBottom: "1px solid",
                borderColor: "grey.300",
            }}
        >
            <Container maxWidth="lg">
                <Toolbar disableGutters sx={{ display: "flex", justifyContent: "space-between" }}>

                    {/* Logo / Title */}
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 800,
                            letterSpacing: "1px",
                            fontFamily: "'Nunito', sans-serif",
                        }}
                    >
                        Siri Cosmetics
                    </Typography>

                    <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                        {user ? (
                            <>
                                <Typography sx={{ mr: 1 }}>Hello, {user.name}</Typography>
                                <Button
                                    component={RouterLink}
                                    to="/profile"
                                    variant="outlined"
                                    sx={{ textTransform: "none" }}
                                >
                                    Profile
                                </Button>

                                <Button
                                    onClick={handleLogout}
                                    variant="contained"
                                    sx={{
                                        backgroundColor: "black",
                                        color: "white",
                                        borderRadius: 4,
                                        px: 3,
                                        py: 1,
                                        textTransform: "none",
                                        fontFamily: "'Nunito', sans-serif",
                                        fontSize: "1rem",
                                        "&:hover": { backgroundColor: "#333" },
                                    }}
                                >
                                    Logout
                                </Button>
                            </>
                        ) : (
                            <Button
                                component={RouterLink}
                                to="/register"
                                variant="contained"
                                sx={{
                                    backgroundColor: "black",
                                    color: "white",
                                    borderRadius: 4,
                                    px: 3,
                                    py: 1,
                                    textTransform: "none",
                                    fontFamily: "'Nunito', sans-serif",
                                    fontSize: "1rem",
                                    "&:hover": { backgroundColor: "#333" },
                                }}
                            >
                                Sign up
                            </Button>
                        )}
                    </Box>

                </Toolbar>
            </Container>
        </AppBar>
    );
};
import { AppBar, Toolbar, Typography, Container, Box, Button, IconButton, Badge } from "@mui/material";
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { Link } from "react-router-dom";
import { colors, fonts } from "../context/globals";
import { useCart } from '../hooks/useCart';

const Header = () => (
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
                    component={Link}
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

                {/* Register Button */}
                <Button
                    component={Link}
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
                        "&:hover": {
                            backgroundColor: colors.hoverOn,
                        },
                    }}
                >
                    Sign up
                </Button>

                {/* Cart button linking to checkout */}
                <Box sx={{ ml: 2 }}>
                    <CartButton />
                </Box>

            </Toolbar>
        </Container>
    </AppBar>
);

export default Header;

function CartButton() {
    const cartContext = useCart();
    const totalQty = cartContext?.cart?.items?.reduce((s, it) => s + (it.quantity || 0), 0) || 0;

    return (
        <IconButton component={Link} to="/checkout" sx={{ color: colors.backgroundSecondary }}>
            <Badge badgeContent={totalQty} color="warning">
                <ShoppingCartIcon />
            </Badge>
        </IconButton>
    );
}
