import React, { useEffect, useState } from "react";
import { Box, Button, CircularProgress, Skeleton, Stack, Typography } from "@mui/material";
import {
  Check as CheckIcon,
  PersonAdd as PersonAddIcon,
  PersonSearch as PersonSearchIcon,
  Schedule as PendingIcon,
  Search as SearchIcon,
  SearchOff as NoResultIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { useLazySearchUserQuery, useSendFriendRequestMutation } from "../../redux/api/api";
import { setIsNotification, setIsSearch } from "../../redux/reducers/misc";
import AalapDialog, { DialogSearch, EmptyState } from "../shared/AalapDialog";
import ChatAvatar from "../shared/ChatAvatar";
import { nameColor } from "../../constants/chatTheme";

const ACCENT = "#ea7070";

const Search = () => {
  const { isSearch } = useSelector((state) => state.misc);
  const dispatch = useDispatch();

  const [searchUser] = useLazySearchUserQuery();
  const [sendFriendRequest] = useSendFriendRequestMutation();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [searching, setSearching] = useState(false);
  const [sendingId, setSendingId] = useState(null);

  const close = () => dispatch(setIsSearch(false));
  const setStatus = (id, requestStatus) =>
    setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, requestStatus } : u)));

  useEffect(() => {
    const text = query.trim();
    if (!text) {
      setUsers([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      searchUser(text)
        .then(({ data }) => setUsers(data?.users || []))
        .catch(() => setUsers([]))
        .finally(() => setSearching(false));
    }, 450);
    return () => clearTimeout(t);
  }, [query]);

  const addFriend = async (user) => {
    setSendingId(user._id);
    try {
      const res = await sendFriendRequest({ userId: user._id }).unwrap();
      setStatus(user._id, "sent");
      toast.success(res?.message || `Request sent to ${user.name}`);
    } catch (error) {
      const message = error?.data?.message || "Something went wrong";
      if (message === "Request already sent") setStatus(user._id, "sent");
      toast.error(message);
    } finally {
      setSendingId(null);
    }
  };

  const action = (u) => {
    if (u.requestStatus === "sent")
      return (
        <Button size="small" disabled startIcon={<PendingIcon />} sx={pill("rgba(90,74,156,0.1)", "#5a4a9c")}>
          Requested
        </Button>
      );
    if (u.requestStatus === "received")
      return (
        <Button
          size="small"
          startIcon={<CheckIcon />}
          onClick={() => {
            close();
            dispatch(setIsNotification(true));
          }}
          sx={pill("rgba(74,222,128,0.18)", "#15803d")}
        >
          Respond
        </Button>
      );
    return (
      <Button
        size="small"
        disabled={sendingId === u._id}
        startIcon={sendingId === u._id ? <CircularProgress size={14} color="inherit" /> : <PersonAddIcon />}
        onClick={() => addFriend(u)}
        sx={pill(`linear-gradient(135deg, ${ACCENT}, #c25a8a)`, "white", true)}
      >
        Add
      </Button>
    );
  };

  return (
    <AalapDialog
      open={isSearch}
      onClose={close}
      icon={<PersonSearchIcon />}
      title="Find people"
      subtitle="Search by name or username and add friends"
      header={
        <DialogSearch
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people…"
          icon={<SearchIcon sx={{ color: "rgba(255,255,255,0.7)" }} />}
        />
      }
    >
      {searching ? (
        <Stack spacing={0.5} sx={{ p: 1.5 }}>
          {[0, 1, 2, 3].map((i) => (
            <Stack key={i} direction="row" alignItems="center" spacing={1.5} sx={{ p: 1 }}>
              <Skeleton variant="circular" width={46} height={46} />
              <Box sx={{ flex: 1 }}>
                <Skeleton width={`${50 + i * 10}%`} />
                <Skeleton width="30%" height={16} />
              </Box>
              <Skeleton variant="rounded" width={70} height={30} sx={{ borderRadius: "999px" }} />
            </Stack>
          ))}
        </Stack>
      ) : !query.trim() ? (
        <EmptyState icon={<PersonSearchIcon />} title="Find your friends on Aalap" text="Type a name or @username to get started." />
      ) : users.length === 0 ? (
        <EmptyState icon={<NoResultIcon />} title="No one found" text={`Nobody matches "${query.trim()}". Check the spelling or try their username.`} />
      ) : (
        <Stack sx={{ p: 1 }}>
          {users.map((u) => (
            <Stack
              key={u._id}
              direction="row"
              alignItems="center"
              spacing={1.5}
              sx={{ px: 1.25, py: 1, borderRadius: "14px", "&:hover": { bgcolor: "white" } }}
            >
              <ChatAvatar src={u.avatar} name={u.name} size={46} sx={{ bgcolor: nameColor(u._id), color: "white" }} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography noWrap sx={{ fontWeight: 600, color: "#1e1e3f" }}>
                  {u.name}
                </Typography>
                <Typography noWrap variant="body2" sx={{ color: "rgba(44,44,84,0.55)" }}>
                  {u.username ? `@${u.username}` : u.bio || "Aalap user"}
                </Typography>
              </Box>
              {action(u)}
            </Stack>
          ))}
        </Stack>
      )}
    </AalapDialog>
  );
};

const pill = (bg, color, gradient) => ({
  borderRadius: "999px",
  px: 1.75,
  textTransform: "none",
  fontWeight: 700,
  whiteSpace: "nowrap",
  color,
  background: bg,
  boxShadow: gradient ? "0 4px 12px rgba(234,112,112,0.3)" : "none",
  "&:hover": { background: bg, filter: "brightness(0.95)" },
  "&.Mui-disabled": { color, opacity: gradient ? 0.7 : 1 },
});

export default Search;
