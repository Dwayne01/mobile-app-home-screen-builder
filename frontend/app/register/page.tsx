"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Link as MuiLink,
  CircularProgress,
  Alert,
} from "@mui/material";
import NextLink from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useRegister } from "@/hooks/useAuth";
import { useToast } from "@/contexts/ToastContext";

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuth();
  const registerMutation = useRegister();
  const { showError } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (password !== confirmPassword) {
      showError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      showError("Password must be at least 6 characters");
      return;
    }

    registerMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          setAuth(data.token, data.user);
          router.push("/");
        },
      }
    );
  }

  return (
    <Box className="min-h-screen flex items-center justify-center bg-gray-50">
      <Container maxWidth="xs">
        <Paper elevation={3} className="p-8">
          <Typography variant="h5" fontWeight={700} textAlign="center" gutterBottom>
            Create Account
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 3 }}>
            Register for the Home Screen Builder
          </Typography>

          {registerMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {registerMutation.error?.message || "Registration failed. Please try again."}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              label="Email"
              type="email"
              fullWidth
              required
              margin="normal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoFocus
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              helperText="At least 6 characters"
            />
            <TextField
              label="Confirm Password"
              type="password"
              fullWidth
              required
              margin="normal"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={registerMutation.isPending || !email || !password || !confirmPassword}
              sx={{ mt: 2, mb: 2 }}
            >
              {registerMutation.isPending ? <CircularProgress size={24} color="inherit" /> : "Register"}
            </Button>
          </Box>

          <Typography variant="body2" textAlign="center">
            Already have an account?{" "}
            <MuiLink component={NextLink} href="/login" underline="hover">
              Log in
            </MuiLink>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
