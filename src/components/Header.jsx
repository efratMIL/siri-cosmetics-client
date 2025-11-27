import React from "react";
import { AppBar, Toolbar, Typography, Container, Box, Button } from "@mui/material";
import { Link } from "react-router-dom";
import {colors} from "../context/globals";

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
                    variant="h5"
                    sx={{
                        color: colors.primary,
                        fontWeight: 800,
                        letterSpacing: "1px",
                        fontFamily: "Nunito, sans-serif",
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
                        fontFamily: "'Nunito', sans-serif",
                        fontSize: "1rem",
                        "&:hover": {
                            backgroundColor: colors.hoverOn,
                        },
                    }}
                >
                    Sign up
                </Button>

            </Toolbar>
        </Container>
    </AppBar>
);

export default Header;
