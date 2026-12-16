import React, { useState } from "react";
import { Box, Button, CircularProgress, Skeleton, Stack, Typography } from "@mui/material";
import {
  NotificationsActive as BellIcon,
  NotificationsNone as EmptyBellIcon,
  PersonAddAlt1 as RequestIcon,
} from "@mui/icons-material";
import moment from "moment";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useErrors } from "../../hooks/hook";
import { useAcceptFriendRequestMutation, useGetNotificationsQuery } from "../../redux/api/api";
import { setIsNotification } from "../../redux/reducers/misc";
import AalapDialog, { EmptyState } from "../shared/AalapDialog";
import ChatAvatar from "../shared/ChatAvatar";
import { nameColor } from "../../constants/chatTheme";

const Notifications = () => {
  const { isNotification } = useSelector((state) => state.misc);
  const dispatch = useDispatch();
  const { isLoading, data, error, isError } = useGetNotificationsQuery();
  const [respond] = useAcceptFriendRequestMutation();
  const [busy, setBusy] = useState(null); // { id, accept }

  useErrors([{ error, isError }]);
  const close = () => dispatch(setIsNotification(false));
  const requests = data?.allRequests || [];

  const handle = async (request, accept) => {
    setBusy({ id: request._id, accept });
    try {
      await respond({ requestId: request._id, accept }).unwrap();
      toast.success(accept ? `You and ${request.sender.name} are now friends` : "Request declined");
    } catch (e) {
      toast.error(e?.data?.message || "Something went wrong");
    } finally {
      setBusy(null);
    }
  };

  return (
    <AalapDialog
      open={isNotification}
      onClose={close}
      icon={<BellIcon />}
      title="Notifications"
      subtitle={
        isLoading ? "Loading…" : requests.length ? `${requests.length} friend request${requests.length > 1 ? "s" : ""}` : "Nothing new"
      }
    >
      {isLoading ? (
        <Stack spacing={1} sx={{ p: 1.5 }}>
          {[0, 1, 2].map((i) => (
            <Stack key={i} direction="row" spacing={1.5} sx={{ p: 1.5, bgcolor: "white", borderRadius: "16px" }}>
              <Skeleton variant="circular" width={48} height={48} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width="75%" />
                <Skeleton width="30%" height={16} />
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  <Skeleton variant="rounded" width={90} height={32} sx={{ borderRadius: "999px" }} />
                  <Skeleton variant="rounded" width={90} height={32} sx={{ borderRadius: "999px" }} />
                </Stack>
              </Box>
            </Stack>
          ))}
        </Stack>
      ) : requests.length === 0 ? (
        <EmptyState icon={<EmptyBellIcon />} title="You're all caught up" text="Friend requests will show up here." />
      ) : (
        <Stack spacing={1} sx={{ p: 1.5 }}>
          {requests.map((r) => {
            const working = busy?.id === r._id;
            return (
              <Stack
                key={r._id}
                direction="row"
                spacing={1.5}
                sx={{
                  p: 1.5,
                  bgcolor: "white",
                  borderRadius: "16px",
                  boxShadow: "0 1px 4px rgba(30,30,63,0.06)",
                  opacity: working ? 0.7 : 1,
                }}
              >
                <Box sx={{ position: "relative", flexShrink: 0 }}>
                  <ChatAvatar src={r.sender.avatar} name={r.sender.name} size={48} sx={{ bgcolor: nameColor(r.sender._id), color: "white" }} />
                  <Box
                    sx={{
                      position: "absolute",
                      right: -2,
                      bottom: -2,
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      bgcolor: "#ea7070",
                      color: "white",
                      border: "2px solid white",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <RequestIcon sx={{ fontSize: 12 }} />
                  </Box>
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ color: "#1e1e3f", lineHeight: 1.35 }}>
                    <b>{r.sender.name}</b> wants to be your friend
                  </Typography>
                  <Typography variant="caption" sx={{ color: "rgba(44,44,84,0.55)" }}>
                    {[r.sender.username && `@${r.sender.username}`, r.createdAt && moment(r.createdAt).fromNow()]
                      .filter(Boolean)
                      .join(" · ")}
                  </Typography>
                  <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
                    <Button
                      size="small"
                      disabled={working}
                      onClick={() => handle(r, true)}
                      sx={{
                        flex: 1,
                        borderRadius: "999px",
                        textTransform: "none",
                        fontWeight: 700,
                        color: "white",
                        background: "linear-gradient(135deg, #5a4a9c, #3b3b72)",
                        "&:hover": { background: "linear-gradient(135deg, #5a4a9c, #2c2c54)" },
                        "&.Mui-disabled": { color: "white" },
                      }}
                    >
                      {working && busy.accept ? <CircularProgress size={16} color="inherit" /> : "Accept"}
                    </Button>
                    <Button
                      size="small"
                      disabled={working}
                      onClick={() => handle(r, false)}
                      sx={{
                        flex: 1,
                        borderRadius: "999px",
                        textTransform: "none",
                        fontWeight: 700,
                        color: "#5a4a9c",
                        bgcolor: "rgba(90,74,156,0.1)",
                        "&:hover": { bgcolor: "rgba(90,74,156,0.18)" },
                      }}
                    >
                      {working && !busy.accept ? <CircularProgress size={16} color="inherit" /> : "Decline"}
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            );
          })}
        </Stack>
      )}
    </AalapDialog>
  );
};

export default Notifications;
