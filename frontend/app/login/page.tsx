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
import { useLogin } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuth();
  const loginMutation = useLogin();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    loginMutation.mutate(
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
            Sign In
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mb: 3 }}>
            Log in to the Home Screen Builder
          </Typography>

          {loginMutation.isError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {loginMutation.error?.message || "Invalid email or password. Please try again."}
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
              autoComplete="current-password"
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loginMutation.isPending || !email || !password}
              sx={{ mt: 2, mb: 2 }}
            >
              {loginMutation.isPending ? <CircularProgress size={24} color="inherit" /> : "Log In"}
            </Button>
          </Box>

          <Typography variant="body2" textAlign="center">
            Don&apos;t have an account?{" "}
            <MuiLink component={NextLink} href="/register" underline="hover">
              Register
            </MuiLink>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}
