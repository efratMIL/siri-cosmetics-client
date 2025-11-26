import React from "react";
import { AppBar, Toolbar, Typography, Container, Box } from "@mui/material";

const Header = () => (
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
            <Toolbar disableGutters>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Typography
                        variant="h5"
                        sx={{
                            fontWeight: 700,
                            letterSpacing: "1px",
                            fontFamily: "Rounded Mplus 1c",
                        }}
                    >
                        Siri Cosmetics
                    </Typography>

                </Box>
            </Toolbar>
        </Container>
    </AppBar>
);

export default Header;
