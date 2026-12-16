import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Stack,
} from "@mui/material";
import React from "react";

// "Delete message?" dialog.
// "Delete for everyone" only shows when every selected message is yours.
const DeleteMessagesDialog = ({
  open,
  count = 1,
  canDeleteForEveryone,
  isLoading,
  onClose,
  onDelete,
}) => {
  const title = count > 1 ? `Delete ${count} messages?` : "Delete message?";

  return (
    <Dialog open={open} onClose={isLoading ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>{title}</DialogTitle>
      <DialogContent sx={{ pb: 0 }}>
        <DialogContentText variant="body2">
          {canDeleteForEveryone
            ? "You can delete for everyone in this chat, or only for yourself."
            : "This will delete only for you. Others in the chat will still see it."}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Stack width="100%" spacing={1} alignItems="flex-end">
          {canDeleteForEveryone && (
            <Button
              sx={{ color: "#d85f5f", fontWeight: 700 }}
              disabled={isLoading}
              onClick={() => onDelete("everyone")}
            >
              Delete for everyone
            </Button>
          )}
          <Button sx={{ color: "#d85f5f", fontWeight: 700 }} disabled={isLoading} onClick={() => onDelete("me")}>
            Delete for me
          </Button>
          <Button color="inherit" disabled={isLoading} onClick={onClose}>
            Cancel
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteMessagesDialog;
