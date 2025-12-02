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

export default Header;
