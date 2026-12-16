import React, { useMemo, useState } from "react";
import { Box, Button, InputBase, Stack, Typography } from "@mui/material";
import {
  People as PeopleIcon,
  Search as SearchIcon,
  PersonAdd as PersonAddIcon,
} from "@mui/icons-material";
import { useDispatch } from "react-redux";
import ChatItem from "../shared/ChatItem";
import { setIsSearch } from "../../redux/reducers/misc";

// Chat list: title, search, and conversations sorted by
// latest message. Used as the desktop sidebar and the phone home screen.
const ChatList = ({
  w = "100%",
  chats = [],
  chatId,
  newMessagesAlert = [],
  handleDeleteChat,
  currentUserId,
  showTitle = true,
}) => {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? chats.filter((c) => c.name?.toLowerCase().includes(q)) : chats;
  }, [chats, query]);

  const totalUnread = newMessagesAlert.reduce((sum, a) => sum + (a.count || 0), 0);

  return (
    <Stack
      width={w}
      height="100%"
      sx={{
        background: "linear-gradient(180deg, #1e1e3f 0%, #2c2c54 55%, #3b3b72 100%)",
        color: "#fff",
        overflow: "hidden",
      }}
    >
      {showTitle && (
        <Stack direction="row" alignItems="center" sx={{ px: 2, pt: { xs: 2, md: 1.25 }, pb: { xs: 1, md: 0.75 } }}>
          <Typography variant="h6" fontWeight={700} sx={{ flex: 1, fontSize: { md: "1.1rem" } }}>
            Chats
          </Typography>
          {totalUnread > 0 && (
            <Typography variant="caption" sx={{ color: "#4ade80", fontWeight: 700 }}>
              {totalUnread} unread
            </Typography>
          )}
        </Stack>
      )}

      {chats.length > 0 && (
        <Box sx={{ px: 1.5, pb: 1, pt: showTitle ? 0 : 1.5 }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{
              px: 1.5,
              py: 0.75,
              borderRadius: "20px",
              bgcolor: "rgba(255,255,255,0.09)",
              border: "1px solid rgba(255,255,255,0.08)",
              "&:focus-within": { borderColor: "rgba(255,255,255,0.3)" },
            }}
          >
            <SearchIcon sx={{ fontSize: 20, opacity: 0.7 }} />
            <InputBase
              placeholder="Search chats"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ flex: 1, color: "white", fontSize: "0.95rem" }}
              inputProps={{ "aria-label": "Search chats" }}
            />
          </Stack>
        </Box>
      )}

      <Box sx={{ flex: 1, overflowY: "auto", pb: 1 }}>
        {filtered.map((data) => {
          const { avatar, _id, name, groupChat, lastMessage, lastActivity } = data;
          const newMessageAlert = newMessagesAlert.find(({ chatId: cId }) => cId === _id);
          return (
            <ChatItem
              key={_id}
              _id={_id}
              name={name}
              avatar={avatar}
              groupChat={groupChat}
              lastMessage={lastMessage}
              lastActivity={lastActivity}
              currentUserId={currentUserId}
              newMessageAlert={newMessageAlert}
              sameSender={chatId === _id}
              handleDeleteChat={handleDeleteChat}
            />
          );
        })}

        {chats.length > 0 && filtered.length === 0 && (
          <Typography textAlign="center" sx={{ mt: 4, opacity: 0.7 }}>
            No chats match "{query}"
          </Typography>
        )}

        {chats.length === 0 && (
          <Stack alignItems="center" spacing={1.5} sx={{ mt: 8, px: 3, textAlign: "center" }}>
            <PeopleIcon sx={{ fontSize: 56, opacity: 0.6 }} />
            <Typography variant="h6" sx={{ opacity: 0.85 }}>
              No friends yet
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.65 }}>
              Find people and send a friend request to start chatting
            </Typography>
            <Button
              variant="contained"
              startIcon={<PersonAddIcon />}
              onClick={() => dispatch(setIsSearch(true))}
              sx={{ mt: 1, bgcolor: "#4ade80", color: "#14142b", fontWeight: 700, "&:hover": { bgcolor: "#22c55e" } }}
            >
              Find people
            </Button>
          </Stack>
        )}
      </Box>
    </Stack>
  );
};

export default ChatList;
