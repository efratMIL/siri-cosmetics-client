import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Container, Box, CssBaseline, ThemeProvider, createTheme } from "@mui/material";

import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import SingleProduct from "./pages/SingleProduct";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";

const theme = createTheme({
    palette: {
        primary: {
            main: '#5c6bc0',
        },
        secondary: {
            main: '#424242',
        },
    },
});

export default function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
                <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
                    <Header />

                    <Container component="main" maxWidth="lg" sx={{ py: 4, flex: 1 }}>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />

                            <Route path="/products" element={<Products />} />
                            <Route path="/products/:id" element={<SingleProduct />} />

                            <Route path="/profile" element={<Profile />} />

                            <Route path="/dashboard" element={<Dashboard />} />
                        </Routes>
                    </Container>

                    <Footer />
                </Box>
            </BrowserRouter>
        </ThemeProvider>
    );
}

