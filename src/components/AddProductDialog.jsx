import React, { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    Box,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
} from "@mui/material";
import { colors, Product_Categories } from "../context/globals";
import { API_BASE_URL } from "../context/globals";
import { useSnackbar } from "../hooks/useSnackbar";
import SnackbarNotification from "./SnackbarNotification";

const CATEGORIES = Product_Categories

// Helper function to format category for display
const formatCategory = (category) => {
    return category
        .split('_')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

export default function AddProductDialog({ open, onClose, onSuccess }) {
    const [newProduct, setNewProduct] = useState({
        name: "",
        description: "",
        price: "",
        category: "",
        inStock: "",
    });
    const [imageFile, setImageFile] = useState(null);
    const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    async function handleAddProduct() {
        if (
            !newProduct.name ||
            !newProduct.price ||
            !newProduct.category ||
            !newProduct.inStock
        ) {
            showSnackbar("Please fill in all required fields", "error");
            return;
        }

        try {
            const formData = new FormData();
            formData.append("name", newProduct.name);
            formData.append("description", newProduct.description);
            formData.append("price", parseFloat(newProduct.price));
            formData.append("category", newProduct.category);
            formData.append("inStock", parseInt(newProduct.inStock));

            if (imageFile) {
                formData.append("image", imageFile);
            }

            const token = localStorage.getItem("token");
            const res = await fetch(`${API_BASE_URL}/api/products`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                showSnackbar(err.message || "Failed to create product", "error");
                return;
            }

            await res.json();
            setNewProduct({
                name: "",
                description: "",
                price: "",
                category: "",
                inStock: "",
            });
            setImageFile(null);
            showSnackbar("Product created successfully", "success");
            if (onSuccess) onSuccess();
            onClose();
        } catch (err) {
            console.error("Error creating product:", err);
            showSnackbar("Error creating product", "error");
        }
    }

    const handleClose = () => {
        setNewProduct({
            name: "",
            description: "",
            price: "",
            category: "",
            inStock: "",
        });
        setImageFile(null);
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle
                sx={{ bgcolor: colors.backgroundSecondary, color: colors.secondary }}
            >
                Add New Product
            </DialogTitle>
            <DialogContent sx={{ mt: 2 }}>
                <TextField
                    fullWidth
                    label="Product Name"
                    required
                    value={newProduct.name}
                    onChange={(e) =>
                        setNewProduct({ ...newProduct, name: e.target.value })
                    }
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    label="Description"
                    multiline
                    rows={3}
                    value={newProduct.description}
                    onChange={(e) =>
                        setNewProduct({ ...newProduct, description: e.target.value })
                    }
                    sx={{ mb: 2 }}
                />
                <TextField
                    fullWidth
                    label="Price"
                    type="number"
                    required
                    value={newProduct.price}
                    onChange={(e) =>
                        setNewProduct({ ...newProduct, price: e.target.value })
                    }
                    sx={{ mb: 2 }}
                />
                <FormControl fullWidth required sx={{ mb: 2 }}>
                    <InputLabel>Category</InputLabel>
                    <Select
                        value={newProduct.category}
                        label="Category"
                        onChange={(e) =>
                            setNewProduct({ ...newProduct, category: e.target.value })
                        }
                    >
                        {CATEGORIES.map((cat) => (
                            <MenuItem key={cat} value={cat}>
                                {formatCategory(cat)}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <TextField
                    fullWidth
                    label="Stock"
                    type="number"
                    required
                    value={newProduct.inStock}
                    onChange={(e) =>
                        setNewProduct({ ...newProduct, inStock: e.target.value })
                    }
                    sx={{ mb: 2 }}
                />
                <Box sx={{ mb: 2 }}>
                    <Button
                        variant="outlined"
                        component="label"
                        fullWidth
                        sx={{
                            borderColor: colors.secondary,
                            color: colors.secondary,
                            '&:hover': {
                                borderColor: colors.primary,
                                bgcolor: colors.background,
                            }
                        }}
                    >
                        {imageFile ? imageFile.name : "Upload Product Image"}
                        <input
                            type="file"
                            hidden
                            accept="image/*"
                            onChange={handleImageChange}
                        />
                    </Button>
                </Box>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
                <Button onClick={handleClose} sx={{ color: colors.text }}>
                    Cancel
                </Button>
                <Button
                    onClick={handleAddProduct}
                    variant="contained"
                    sx={{
                        bgcolor: colors.secondary,
                        color: colors.backgroundSecondary,
                        "&:hover": {
                            bgcolor: colors.button,
                        },
                    }}
                >
                    Add Product
                </Button>
                <SnackbarNotification snackbar={snackbar} onClose={closeSnackbar} />
            </DialogActions>
        </Dialog>
    );
}
