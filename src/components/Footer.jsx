import React from "react";
import { Box, Container, Typography } from "@mui/material";
import { colors } from "../context/globals";

const Footer = () => (
    <Box component="footer" sx={{ bgcolor: colors.text, py: 3 }}>
        <Container maxWidth="lg">
            <Typography variant="body2" sx={{ textAlign: "center", color: colors.backgroundSecondary }}>
                &copy; software engineering project - Siri Cosmetics 2026 all rights reserved.
            </Typography>
        </Container>
    </Box>
);

export default Footer;
