import React from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    CardActions,
    CardMedia,
    Typography,
    Button,
    CircularProgress,
    Alert
} from "@mui/material";

const ProductCard = ({ product, imageSrc }) => {
    return (
        <Grid key={product._id} xs={12} sm={6} md={4} lg={3}>
            <Card
                sx={{
                    height: "100%",
                    borderRadius: 3,
                    boxShadow: 3,
                    display: "flex",
                    flexDirection: "column"
                }}
            >
                <CardMedia
                    component="img"
                    height="180"
                    image={imageSrc}
                    alt={product.name}
                    sx={{ objectFit: "cover", width: "100%" }}
                />

                <CardContent sx={{ flexGrow: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                        {product.name}
                    </Typography>

                    <Typography
                        variant="body2"
                        sx={{ color: "text.secondary", mt: 1, mb: 2 }}
                    >
                        {product.description}
                    </Typography>

                    <Typography variant="h6" color="primary">
                        ₪{product.price.toFixed(2)}
                    </Typography>
                </CardContent>

                <CardActions sx={{ p: 2 }}>
                    <Button
                        fullWidth
                        variant="contained"
                        color="primary"
                        sx={{ borderRadius: 2 }}
                    >
                        הוסף לעגלה
                    </Button>
                </CardActions>
            </Card>
        </Grid>
    );
};

export default ProductCard;