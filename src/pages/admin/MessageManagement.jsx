import React from "react";
import { Paper, Typography, Stack } from "@mui/material";
import AdminLayout from "../../components/layout/AdminLayout";

const MessagesManagement = () => {
  return (
    <AdminLayout>
      <Stack
        height="80vh"
        alignItems="center"
        justifyContent="center"
        spacing={2}
      >
        <Paper
          elevation={3}
          sx={{
            padding: "2rem",
            borderRadius: "1rem",
            maxWidth: "600px",
            textAlign: "center",
          }}
        >
          <Typography variant="h4" gutterBottom>
            Messages Management
          </Typography>
          <Typography variant="body1" color="text.secondary">
            🔒 For privacy reasons, we do not store or expose user messages in
            the admin panel.  
            This ensures that all conversations remain private and secure.
          </Typography>
        </Paper>
      </Stack>
    </AdminLayout>
  );
};

export default MessagesManagement;
