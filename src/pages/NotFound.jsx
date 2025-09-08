import React from "react";
import { useNavigate } from "react-router-dom";
import { Button, Typography, Box } from "@mui/material";
import { motion } from "framer-motion";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      height="100vh"
      sx={{
        background: "linear-gradient(to bottom right, #0f172a, #1e293b)",
        color: "white",
        textAlign: "center",
        p: 2,
      }}
    >
      {/* Animated 404 */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <Typography
          variant="h1"
          fontWeight="bold"
          sx={{
            fontSize: { xs: "6rem", md: "10rem" },
            background: "linear-gradient(90deg, #ec4899, #8b5cf6, #3b82f6)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          404
        </Typography>
      </motion.div>

      {/* Subtitle */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
      >
        <Typography variant="h5" fontWeight="600" color="gray.300">
          Oops! Page Not Found
        </Typography>
      </motion.div>

      {/* Description */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.6 }}
      >
        <Typography
          variant="body1"
          sx={{ mt: 1, maxWidth: "500px", color: "gray.400" }}
        >
          The page you are looking for might have been removed, had its name
          changed, or is temporarily unavailable.
        </Typography>
      </motion.div>

      {/* Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        style={{ marginTop: "1.5rem" }}
      >
        <Button
          variant="contained"
          sx={{
            px: 4,
            py: 1.5,
            borderRadius: "2rem",
            fontSize: "1rem",
            fontWeight: "500",
            background: "linear-gradient(90deg, #8b5cf6, #ec4899)",
            "&:hover": {
              background: "linear-gradient(90deg, #ec4899, #8b5cf6)",
            },
          }}
          onClick={() => navigate("/")}
        >
          Go Back Home
        </Button>
      </motion.div>
    </Box>
  );
};

export default NotFound;
