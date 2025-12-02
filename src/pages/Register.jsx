// src/pages/Registration.jsx
import React, { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import axios from "axios";
import {
  Box,
  Button,
  TextField,
  Typography,
  Container,
  Paper,
  Alert,
  Grid,
  Link,
} from "@mui/material";
import { colors, API_BASE_URL } from "../context/globals";
import { useAuth } from "../context/AuthContext";

const Registration = () => {
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const { setUser } = useAuth();

  const handleChange = (e) => {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!values.name || !values.email || !values.password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (values.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: values.name,
        email: values.email,
        phone: values.phone,
        address: values.address,
        password: values.password,
      };

      const res = await axios.post(`${API_BASE_URL}/api/users/register`, payload, {
        withCredentials: true,
      });

      // if API returns user/token, set in auth context
      if (res.data?.user) {
        setUser(res.data.user, res.data.token);
      }

      setSuccessMsg("Registration successful! Redirecting...");
      // ✅ after successful registration → go to home
      setTimeout(() => navigate("/"), 1200);
    } catch (err) {
      if (err.response?.status === 400) {
        setError(err.response.data?.message || "Invalid data.");
      } else if (err.response?.status === 409) {
        setError("User with this email already exists.");
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: colors.backgroundSecondary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 3,
            bgcolor: colors.background,
          }}
        >
          <Typography
            variant="h4"
            component="h1"
            align="center"
            sx={{ mb: 3, fontWeight: "bold", color: colors.primary }}
          >
            Create Account
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {successMsg && (
            <Alert severity="success" sx={{ mb: 2 }}>
              {successMsg}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Full Name"
              name="name"
              fullWidth
              required
              margin="normal"
              value={values.name}
              onChange={handleChange}
            />

            <TextField
              label="Email"
              name="email"
              type="email"
              fullWidth
              required
              margin="normal"
              value={values.email}
              onChange={handleChange}
            />

            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Phone"
                  name="phone"
                  fullWidth
                  margin="normal"
                  value={values.phone}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Address"
                  name="address"
                  fullWidth
                  margin="normal"
                  value={values.address}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>

            <TextField
              label="Password"
              name="password"
              type="password"
              fullWidth
              required
              margin="normal"
              value={values.password}
              onChange={handleChange}
            />

            <TextField
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              fullWidth
              required
              margin="normal"
              value={values.confirmPassword}
              onChange={handleChange}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                mt: 3,
                py: 1.2,
                fontSize: "1rem",
                borderRadius: "999px",
                bgcolor: colors.button,
                color: colors.backgroundSecondary,
                "&:hover": { bgcolor: colors.hoverOn },
              }}
            >
              {loading ? "Creating account..." : "Sign Up"}
            </Button>

            <Typography align="center" sx={{ mt: 2 }}>
              Already have an account?{" "}
              <Link component={RouterLink} to="/login">
                Login
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Registration;
