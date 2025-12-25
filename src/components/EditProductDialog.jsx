import React, { useState, useEffect } from "react";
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

export default function EditProductDialog({ open, onClose, product, onSuccess }) {
  const { snackbar, showSnackbar, closeSnackbar } = useSnackbar();
  const [editedProduct, setEditedProduct] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    inStock: "",
  });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    if (product && open) {
      setEditedProduct({
        name: product.name || "",
        description: product.description || "",
        price: product.price || "",
        category: product.category || "",
        inStock: product.inStock || "",
      });
      setImageFile(null);
    }
  }, [product, open]);

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  async function handleUpdateProduct() {
    if (
      !editedProduct.name ||
      !editedProduct.price ||
      !editedProduct.category ||
      editedProduct.inStock === ""
    ) {
      showSnackbar("Please fill in all required fields", "warning");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", editedProduct.name);
      formData.append("description", editedProduct.description);
      formData.append("price", parseFloat(editedProduct.price));
      formData.append("category", editedProduct.category);
      formData.append("inStock", parseInt(editedProduct.inStock));
      
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE_URL}/api/products/${product._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        showSnackbar(err.message || "Failed to update product", "error");
        return;
      }

      await res.json();
      showSnackbar("Product updated successfully", "success");
      if (onSuccess) onSuccess();
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      console.error("Error updating product:", err);
      showSnackbar("Error updating product", "error");
    }
  }

  const handleClose = () => {
    setImageFile(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{ bgcolor: colors.backgroundSecondary, color: colors.secondary }}
      >
        Edit Product
      </DialogTitle>
      <DialogContent sx={{ mt: 2 }}>
        <TextField
          fullWidth
          label="Product Name"
          required
          value={editedProduct.name}
          onChange={(e) =>
            setEditedProduct({ ...editedProduct, name: e.target.value })
          }
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Description"
          multiline
          rows={3}
          value={editedProduct.description}
          onChange={(e) =>
            setEditedProduct({ ...editedProduct, description: e.target.value })
          }
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Price"
          type="number"
          required
          value={editedProduct.price}
          onChange={(e) =>
            setEditedProduct({ ...editedProduct, price: e.target.value })
          }
          sx={{ mb: 2 }}
        />
        <FormControl fullWidth required sx={{ mb: 2 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={editedProduct.category}
            label="Category"
            onChange={(e) =>
              setEditedProduct({ ...editedProduct, category: e.target.value })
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
          value={editedProduct.inStock}
          onChange={(e) =>
            setEditedProduct({ ...editedProduct, inStock: e.target.value })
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
            {imageFile ? imageFile.name : "Upload New Product Image (Optional)"}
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
          onClick={handleUpdateProduct}
          variant="contained"
          sx={{
            bgcolor: colors.secondary,
            color: colors.backgroundSecondary,
            "&:hover": {
              bgcolor: colors.button,
            },
          }}
        >
          Update Product
        </Button>
      </DialogActions>
      <SnackbarNotification snackbar={snackbar} onClose={closeSnackbar} />
    </Dialog>
  );
}
