import React, { useCallback, useEffect, useRef, useState } from "react";
import Header from "./Header";
import Title from "../shared/Title";
import { Box, Drawer, Grid, Skeleton } from "@mui/material";
import ChatList from "../specific/ChatList";
import { ChatListSkeleton } from "./Skeletons";
import api from "../../redux/api/api";
import { useNavigate, useParams } from "react-router-dom";
import Profile from "../specific/Profile";
import { useMyChatsQuery } from "../../redux/api/api";
import { useDispatch, useSelector } from "react-redux";
import {
  setIsDeleteMenu,
  setIsMobile,
  setSelectedDeleteChat,
} from "../../redux/reducers/misc";
import { useErrors, useSocketEvents } from "../../hooks/hook";
import { getSocket } from "../../socket";
import {
  NEW_MESSAGE_ALERT,
  NEW_REQUEST,
  ONLINE_USERS,
  REFETCH_CHATS,
} from "../../constants/events";
import {
  incrementNotification,
  setNewMessagesAlert,
} from "../../redux/reducers/chat";
import { getOrSaveFromStorage } from "../../lib/features";
import DeleteChatMenu from "../dialogs/DeleteChatMenu";

const AppLayout = () => (WrappedComponent) => {
  return (props) => {
    const params = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const chatId = params.chatId;
    const deleteMenuAnchor = useRef(null);

    const [onlineUsers, setOnlineUsers] = useState([]);

    const socket = getSocket();

    const { isMobile } = useSelector((state) => state.misc);
    const { user } = useSelector((state) => state.auth);
    const { newMessagesAlert } = useSelector((state) => state.chat);

    const { isLoading, data, isError, error, refetch } = useMyChatsQuery("");

    useErrors([{ isError, error }]);

    useEffect(() => {
      getOrSaveFromStorage({ key: NEW_MESSAGE_ALERT, value: newMessagesAlert });
    }, [newMessagesAlert]);

    const handleDeleteChat = (e, chatId, groupChat) => {
      dispatch(setIsDeleteMenu(true));
      dispatch(setSelectedDeleteChat({ chatId, groupChat }));
      deleteMenuAnchor.current = e.currentTarget;
    };
    const handleMobileClose = () => dispatch(setIsMobile(false));

    // Refresh last-message previews and order, at most every 800ms
    const previewTimer = useRef(null);
    const refreshPreviews = useCallback(() => {
      clearTimeout(previewTimer.current);
      previewTimer.current = setTimeout(() => refetch(), 800);
    }, [refetch]);
    useEffect(() => () => clearTimeout(previewTimer.current), []);

    const newMessageAlertListener = useCallback(
      (data) => {
        refreshPreviews();
        if (data.chatId === chatId) return;
        dispatch(setNewMessagesAlert(data));
      },
      [chatId, refreshPreviews]
    );
    const newRequestListener = useCallback(() => {
      dispatch(incrementNotification());
    }, [dispatch]);

    // Chat list changed (group renamed, picture, members...). Refresh it and
    // the info panel; leave the open chat only if we're no longer in it.
    const refetchListener = useCallback(async () => {
      dispatch(api.util.invalidateTags(["ChatInfo"]));
      const res = await refetch();
      const stillIn = !chatId || res?.data?.chats?.some((c) => String(c._id) === String(chatId));
      if (!stillIn) navigate("/");
    }, [refetch, navigate, chatId, dispatch]);

    const onlineUsersListener = useCallback((data) => {
      setOnlineUsers(data);
    }, []);

    // For quick chenge
    const eventHandlers = {
      [NEW_MESSAGE_ALERT]: newMessageAlertListener,
      [NEW_REQUEST]: newRequestListener,
      [REFETCH_CHATS]: refetchListener,
      [ONLINE_USERS]: onlineUsersListener,
    };

    useSocketEvents(socket, eventHandlers);

    // Ask for the current online list whenever a page mounts
    useEffect(() => {
      socket.emit(ONLINE_USERS);
    }, [socket]);
    return (
      <Box
        sx={{
          height: "100dvh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Title />
        <Header />
        <DeleteChatMenu
          dispatch={dispatch}
          deleteMenuAnchor={deleteMenuAnchor}
        />


        {/* Fills the space left under the header; columns scroll on their own */}
        <Grid
          container
          sx={{ flex: 1, minHeight: 0, flexWrap: "nowrap", overflow: "hidden" }}
        >
          <Grid
            item
            sm={4}
            md={3}
            sx={{
              display: { xs: "none", sm: "block" },
              overflow: "hidden",
            }}
            height={"100%"}
          >
            {isLoading ? (
              <ChatListSkeleton />
            ) : (
              <ChatList
                chats={data?.chats}
                chatId={chatId}
                handleDeleteChat={handleDeleteChat}
                newMessagesAlert={newMessagesAlert}
                currentUserId={user?._id}
              />
            )}
          </Grid>

          <Grid
            item
            xs={12}
            sm={8}
            md={chatId ? 9 : 5}
            lg={chatId ? 9 : 6}
            height={"100%"}
            sx={{ display: "flex", flexDirection: "column", overflow: "hidden" }}
          >
            <WrappedComponent
              {...props}
              chatId={chatId}
              user={user}
              chats={data?.chats}
              onlineUsers={onlineUsers}
              // Phones show the chat list as the home screen
              chatList={
                isLoading ? (
                  <ChatListSkeleton />
                ) : (
                  <ChatList
                    chats={data?.chats}
                    chatId={chatId}
                    handleDeleteChat={handleDeleteChat}
                    newMessagesAlert={newMessagesAlert}
                    currentUserId={user?._id}
                  />
                )
              }
            />
          </Grid>

          <Grid
            item
            md={4}
            lg={3}
            height={"100%"}
            sx={{
              // My own profile shows on the home page only; an open chat
              // uses the full width with its own header instead.
              display: { xs: "none", md: chatId ? "none" : "block" },
              padding: "1.5rem 1rem",
              bgcolor: "rgba(0,0,0,0.85)",
              overflowY: "auto",
            }}
          >
            <Profile user={user} />
          </Grid>
        </Grid>
      </Box>
    );
  };
};

export default AppLayout;

