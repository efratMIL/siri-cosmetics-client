import { useState, useEffect } from "react";
import { Box } from "@mui/material";
import loading1 from "./loading image 1.jpg";
import loading2 from "./loading image 2.jpg";
import loading3 from "./loading image 3.jpg";
import loading4 from "./loading image 4.jpg";

export function useLoadingSignal() {
    const [isLoading, setIsLoading] = useState(false);
    const [currentImage, setCurrentImage] = useState(0);
    const images = [loading1, loading2, loading3, loading4];

    useEffect(() => {
        if (!isLoading) return;
        const interval = setInterval(() => {
            setCurrentImage((prev) => (prev + 1) % images.length);
        }, 300);
        return () => clearInterval(interval);
    }, [isLoading, images.length]);

    const showLoading = () => setIsLoading(true);
    const hideLoading = () => setIsLoading(false);

    const LoadingComponent = () =>
        isLoading ? (
            <Box
                sx={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    width: "100vw",
                    height: "100vh",
                    backgroundColor: "transparent",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    zIndex: 9999,
                }}
            >
                <Box
                    component="img"
                    src={images[currentImage]}
                    sx={{
                        width: "250px",
                        height: "250px",
                        objectFit: "contain",
                    }}
                />
            </Box>
        ) : null;

    return { showLoading, hideLoading, LoadingComponent };
}