import React from "react";
import { Box, Container, Typography } from "@mui/material";
import { colors } from "../context/globals";

const Footer = () => (
    <Box component="footer" sx={{ bgcolor: colors.text, py: 3 }}>
        <Container maxWidth="lg">
            <Typography variant="body2" sx={{ textAlign: "center", color: colors.backgroundSecondary }}>
                &copy; 2024 פרויקט ספרינט ראשון. כל הזכויות שמורות.
            </Typography>
        </Container>
    </Box>
);

export default Footer;
