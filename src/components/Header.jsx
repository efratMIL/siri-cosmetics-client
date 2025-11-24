import React from "react";
import { AppBar, Toolbar, Typography, Container, Box } from "@mui/material";

const Header = () => (
    <AppBar position="sticky" sx={{ bgcolor: "grey.900" }}>
        <Container maxWidth="lg">
            <Toolbar>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Typography variant="h5" component="h1" sx={{ fontWeight: "bold", color: "primary.light" }}>
                        שם הפרויקט
                    </Typography>
                </Box>
            </Toolbar>
        </Container>
    </AppBar>
);

export default Header;
