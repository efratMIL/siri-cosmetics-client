export const colors = {
  primary:"#ffb6d9ff",
  gradiant: "linear-gradient(1800deg, #ff8abf, #ffb6d9ff)",
  secondary: "#713c5dff",
  background: "#ffe4f3",
  backgroundSecondary: "#fcf4f9ff",
  text: "#3e3d3eff",
  button: "#0f0e0eff",
  hoverOn: "#333",
  shadow: "#4b293eff"
};

export const fonts = {
  primary: "'Nunito', sans-serif",
  secondary: "'Rounded Mplus 1c', sans-serif",
};

export const Product_Categories = [
  'Skin Care',
  'Makeup',
  'Hair Care',
  'Nail Care',
  'Body Care',
  'Facial Treatments',
  'Hair Removal',
  'Tools & Accessories',
  'Men Care',
  'Organic & Natural',
  'Kits & Bundles',
  'Other'
];

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || `http://localhost:${import.meta.env.VITE_PORT || 8080}`;
