import React from "react";
import { Box, Container, Typography } from "@mui/material";

const Footer = () => (
    <Box component="footer" sx={{ bgcolor: "grey.900", mt: 10, py: 3 }}>
        <Container maxWidth="lg">
            <Typography variant="body2" sx={{ textAlign: "center", color: "grey.400" }}>
                &copy; 2024 פרויקט ספרינט ראשון. כל הזכויות שמורות.
            </Typography>
        </Container>
    </Box>
);

export default Footer;
