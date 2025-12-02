import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Container, Box, CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { CartProvider } from "./hooks/useCart";
import { fonts, colors } from "./context/globals";

import Header from "./components/Header";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import SingleProduct from "./pages/SingleProduct";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";
import { AuthProvider } from "./context/AuthContext";
import Payment from "./pages/Payment";


const theme = createTheme({
    typography: {
        fontFamily: fonts.secondary,
        h1: { fontFamily: fonts.primary },
        h2: { fontFamily: fonts.primary },
        h3: { fontFamily: fonts.primary },
        h4: { fontFamily: fonts.primary },
        h5: { fontFamily: fonts.primary },
        h6: { fontFamily: fonts.primary },
    },
    palette: {
        primary: {
            main: colors.primary,
        },
        secondary: {
            main: colors.secondary,
        },
    },
});


export default function App() {
    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <AuthProvider>
                <BrowserRouter>
                    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
                        <Header />

                        <Box component="main" sx={{ flex: 1, p: 0 }}>
            <BrowserRouter>
                <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
                    <Header />

                    <Box component="main" sx={{ flex: 1, p: 0 }}>
                        <CartProvider>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />
                                <Route path="/products" element={<Products />} />
                                <Route path="/products/:id" element={<SingleProduct />} />
                                <Route path="/profile" element={<Profile />} />
                                <Route path="/dashboard" element={<Dashboard />} />
                            </Routes>
                        </Box>


                        <Footer />
                    </Box>
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
                                <Route path="/checkout" element={<Payment />} />
                                <Route path="/profile" element={<Profile />} />
                                <Route path="/dashboard" element={<Dashboard />} />
                            </Routes>
                        </CartProvider>
                    </Box>


                    <Footer />
                </Box>
            </BrowserRouter>
        </ThemeProvider >
    );
}

