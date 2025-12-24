import React from "react";
import { Box, Typography, Container } from "@mui/material";
import { colors, fonts } from "../context/globals";

const About = () => {
    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Box sx={{ textAlign: "center", mb: 4 }}>
                <Typography
                    variant="h3"
                    sx={{
                        fontWeight: 700,
                        mb: 2,
                        color: colors.primary,
                        fontFamily: fonts.primary,
                    }}
                >
                    About Siri Cosmetics
                </Typography>
            </Box>
            <Box sx={{ lineHeight: 1.6 }}>
                <Typography variant="body1" sx={{ mb: 2 }}>
                    Welcome to Siri Cosmetics, your premier destination for high-quality beauty products and personalized cosmetic services. We are dedicated to providing exceptional products and experiences that enhance your natural beauty and confidence.
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                    Our mission is to offer a wide range of cosmetics that cater to all skin types and preferences, ensuring that every customer finds something perfect for their needs. From skincare essentials to makeup must-haves, we source the best ingredients and formulations to deliver outstanding results.
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                    At Siri Cosmetics, we believe in empowering individuals through beauty. Whether you're booking an appointment for professional treatments or shopping our curated collection online, our team is here to support you every step of the way.
                </Typography>
                <Typography variant="body1">
                    Thank you for choosing Siri Cosmetics. We look forward to serving you and helping you look and feel your best!
                </Typography>
            </Box>
        </Container>
    );
};

export default About;