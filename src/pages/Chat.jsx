import moment from "moment";
import React, { Fragment, useCallback, useEffect, useMemo } from "react";
import AppLayout from "../components/layout/AppLayout";
import { IconButton, Menu, MenuItem, Skeleton, Stack, Tooltip, Typography } from "@mui/material";
import { useRef } from "react";
import { AttachFile as AttachFileIcon, Send as SendIcon, EmojiEmotions as EmojiIcon, Close as CloseIcon, Delete as DeleteIcon } from "@mui/icons-material";
import { grayColor, orange } from "../constants/color";
import { InputBox } from "../components/styles/StyleComponents";
import FileMenu from "../components/dialogs/FileMenu";
import MessageComponent from "../components/shared/MessageComponent";
import { getSocket } from "../socket";
import { useState } from "react";
import { ALERT, MESSAGE_DELETED, NEW_MESSAGE, START_TYPING, STOP_TYPING } from "../constants/events";
import { useChatDetailsQuery, useDeleteMessagesMutation, useGetMessagesQuery } from "../redux/api/api";
import DeleteMessagesDialog from "../components/dialogs/DeleteMessagesDialog";
import toast from "react-hot-toast";
import { useErrors, useSocketEvents } from "../hooks/hook";
import { useInfiniteScrollTop } from "6pp";
import { useDispatch } from "react-redux";
import { setIsFileMenu } from "../redux/reducers/misc";
import { removeNewMessagesAlert } from "../redux/reducers/chat";
import ChatHeader from "../components/specific/ChatHeader";
import { useNavigate } from "react-router-dom";
import { Box } from "@mui/material";
import EmojiPicker from "emoji-picker-react";


const Chat = ({chatId, user, chats = [], onlineUsers = [] }) => {
  const socket = getSocket();
  const dispatch = useDispatch(); 
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const bottomRef = useRef(null);
 
 

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [page, setPage ] = useState(1);
  const [fileMenuAnchor, setFileMenuAnchor ] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);


  // ---- Message selection / delete (WhatsApp style) ----
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [messageMenu, setMessageMenu] = useState(null); // { position, message }
  const [deleteTargets, setDeleteTargets] = useState(null); // array of messages
  const [deleteMessages, { isLoading: isDeleting }] = useDeleteMessagesMutation();

  const [IamTyping, setIamTyping] = useState(false);
  const [userTyping, setUserTyping] = useState(false);
  const typingTimeout = useRef(null);


  const chatDetails = useChatDetailsQuery({ chatId, skip: !chatId });
  const oldMessageChunk = useGetMessagesQuery({ chatId, page });

  const { data: oldMessages, setData: setOldMessages } = 
  useInfiniteScrollTop(
    containerRef,
    oldMessageChunk.data?.totalPages,
    page,
    setPage,
    oldMessageChunk.data?.messages
  );
 

  const errors = [
    { isError: chatDetails.isError, error:chatDetails.error },
    { isError: oldMessageChunk.isError, error:oldMessageChunk.error }
  ];
  const members = chatDetails?.data?.chat?.members;

  const messageOnChange = (e) => {
    setMessage(e.target.value);
    if(!IamTyping){
      socket.emit(START_TYPING, { members, chatId});
      setIamTyping(true);
    }

    if(typingTimeout.current) clearTimeout(typingTimeout.current);

    typingTimeout.current = setTimeout(()=> {
      socket.emit(STOP_TYPING, {members, chatId});
      setIamTyping(false);
    },[2000]);

  };

  const handleFileOpen = (e) => {

    dispatch(setIsFileMenu(true));
    setFileMenuAnchor(e.currentTarget);
    
  };

  const handleEmojiClick = (emojiData) => {
  setMessage((prevMessage) => prevMessage + emojiData.emoji);
  setShowEmojiPicker(false);
};

const toggleEmojiPicker = () => {
  setShowEmojiPicker((prev) => !prev);
};


  const submitHandler = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    socket.emit(NEW_MESSAGE,{ chatId, members,message});
    setMessage("");
  };

  useEffect(() => {
    dispatch(removeNewMessagesAlert(chatId));

    return () => {
      setMessages([]);
      setMessage("");
      setOldMessages([]);
      setPage(1);
      setSelectionMode(false);
      setSelectedIds([]);
      setUserTyping(false);
    };
  }, [chatId]);

  useEffect(() => {
    if( bottomRef.current)
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if(chatDetails.isError) return navigate("/");
  }, [chatDetails.data]);

  const newMessagsListener = useCallback((data) => {
    if(data.chatId !== chatId) return;
    setMessages((prev) => [...prev, data.message ]);
  }, [chatId]);


  const startTypingListener = useCallback((data) => {
    if(data.chatId !== chatId) return;
    setUserTyping(true);
  }, [chatId]);

  const stopTypingListener = useCallback((data) => {
    if(data.chatId !== chatId) return;
    setUserTyping(false);

  }, [chatId]
);
  // Apply a change to both loaded history and live messages
  const updateAllMessages = useCallback((updater) => {
    setMessages(updater);
    setOldMessages(updater);
  }, [setOldMessages]);

  const markDeletedForEveryone = useCallback((ids) => {
    const idSet = new Set(ids.map(String));
    updateAllMessages((prev) =>
      prev.map((m) =>
        idSet.has(String(m._id))
          ? { ...m, deletedForEveryone: true, content: "", attachments: [] }
          : m
      )
    );
  }, [updateAllMessages]);

  const messageDeletedListener = useCallback((data) => {
    if (data.chatId !== chatId) return;
    markDeletedForEveryone(data.messageIds);
  }, [chatId, markDeletedForEveryone]);

const alertListener = useCallback((data) => {
  if(data.chatId !== chatId )return;
    const messageForAlert = {
                content:data.message,
                sender:{
                    _id: "sjnnckaoutdbsjvc",
                    name: "Admin",
                },
                chat: chatId,
                createdAt: new Date().toISOString(),
            };

            setMessages((prev) => [...prev, messageForAlert]);
    
  }, [chatId]);

 

 const eventHandler = {
   [ALERT]: alertListener,
   [NEW_MESSAGE]: newMessagsListener,
   [START_TYPING]: startTypingListener,
   [STOP_TYPING]: stopTypingListener,
   [MESSAGE_DELETED]: messageDeletedListener,

 
  };

 useSocketEvents(socket, eventHandler);

  useErrors(errors);
  const allMessages = [...oldMessages, ...messages ];

  const exitSelection = () => {
    setSelectionMode(false);
    setSelectedIds([]);
  };

  const toggleSelect = useCallback((msg) => {
    const id = String(msg._id);
    setSelectionMode(true);
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  // Leave selection mode when the last message is unselected
  useEffect(() => {
    if (selectionMode && selectedIds.length === 0) setSelectionMode(false);
  }, [selectedIds, selectionMode]);

  const openMessageMenu = useCallback((position, msg) => {
    setMessageMenu({ position, message: msg });
  }, []);

  const closeMessageMenu = () => setMessageMenu(null);

  const askDeleteSelected = () => {
    const targets = allMessages.filter((m) => selectedIds.includes(String(m._id)));
    if (targets.length) setDeleteTargets(targets);
  };

  // "Delete for everyone" only if all are mine and not already deleted
  const canDeleteForEveryone = useMemo(
    () =>
      !!deleteTargets?.length &&
      deleteTargets.every(
        (m) => m.sender?._id === user._id && !m.deletedForEveryone
      ),
    [deleteTargets, user._id]
  );

  const handleDelete = async (type) => {
    const messageIds = deleteTargets.map((m) => String(m._id));
    try {
      const res = await deleteMessages({ chatId, messageIds, type }).unwrap();
      if (type === "me") {
        const idSet = new Set(messageIds);
        updateAllMessages((prev) => prev.filter((m) => !idSet.has(String(m._id))));
      } else {
        markDeletedForEveryone(messageIds);
      }
      toast.success(res?.message || "Deleted");
      setDeleteTargets(null);
      exitSelection();
    } catch (error) {
      toast.error(error?.data?.message || "Could not delete message");
    }
  };

  const currentChat = chats?.find((c) => c._id === chatId);

  return chatDetails.isLoading ? ( <Skeleton /> ) : (
    <Fragment>
    {selectionMode ? (
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{
          flexShrink: 0,
          px: 1,
          py: 0.5,
          bgcolor: "#075E54",
          color: "white",
        }}
      >
        <Tooltip title="Cancel">
          <IconButton onClick={exitSelection} sx={{ color: "white" }}>
            <CloseIcon />
          </IconButton>
        </Tooltip>
        <Typography sx={{ flex: 1 }}>
          {selectedIds.length} selected
        </Typography>
        <Tooltip title="Delete">
          <span>
            <IconButton
              onClick={askDeleteSelected}
              disabled={selectedIds.length === 0}
              sx={{ color: "white" }}
            >
              <DeleteIcon />
            </IconButton>
          </span>
        </Tooltip>
      </Stack>
    ) : (
      <ChatHeader
        chat={currentChat}
        onlineUsers={onlineUsers}
        isTyping={userTyping}
      />
    )}
    <Stack
      ref ={containerRef}
      boxSizing={"border-box"}
      sx={{
        flex: 1,
        minHeight: 0,
        overflowX:"hidden",
        overflowY: "auto",
        py: 1,
        // WhatsApp-like soft wallpaper
        bgcolor: "#efeae2",
        backgroundImage:
          "radial-gradient(rgba(0,0,0,0.035) 1px, transparent 1px), radial-gradient(rgba(0,0,0,0.025) 1px, transparent 1px)",
        backgroundSize: "22px 22px, 22px 22px",
        backgroundPosition: "0 0, 11px 11px",
      }}
      
      >

       { allMessages.map((i, index) => {
              const prev = allMessages[index - 1];
              const day = i.createdAt ? moment(i.createdAt).startOf("day").valueOf() : null;
              const prevDay = prev?.createdAt ? moment(prev.createdAt).startOf("day").valueOf() : null;
              const newDay = day !== null && day !== prevDay;
              const sameRun =
                !newDay && prev && String(prev.sender?._id) === String(i.sender?._id);
              return (
                <React.Fragment key={i._id || `alert-${index}`}>
                  {newDay && <DateChip date={i.createdAt} />}
                  <MessageComponent
                    message ={i}
                    user={user}
                    selectionMode={selectionMode}
                    selected={selectedIds.includes(String(i._id))}
                    onToggleSelect={toggleSelect}
                    onOpenMenu={openMessageMenu}
                    firstInGroup={!sameRun}
                    showName={!!currentChat?.groupChat && !sameRun && String(i.sender?._id) !== String(user?._id)}
                  />
                </React.Fragment>
              );
            }) }


            <div ref={bottomRef}/>

    </Stack>
    <form
    style={{
      flexShrink: 0,
      position: "relative",
    }}
     onSubmit={submitHandler}
    >

<Stack
  direction="row"
  alignItems="center"
  spacing={1.5}
  sx={{
    width: "100%",
    px: { xs: 1, sm: 2 },
    py: 1,
    pb:1,
    position: "sticky",
    bottom: 0,
    bgcolor: "background.paper",
    borderTop: "1px solid rgba(0,0,0,0.1)",
    boxShadow: "0 -2px 6px rgba(0,0,0,0.05)",
  }}
>
  {/* Input box wrapper */}
  <Box
    sx={{
      flexGrow: 1,
      display: "flex",
      alignItems: "center",
      bgcolor: "rgba(0,0,0,0.04)",
      borderRadius: "25px",
      px: 1,
      py: 1,
      boxShadow: "inset 0 1px 2px rgba(0,0,0,0.1)",
    }}
  >

{/* Emoji picker button */}
<IconButton
  onClick={toggleEmojiPicker}
  size="small"
  sx={{
    mr: 0.5,
    color: "text.secondary",
  }}
>
  <EmojiIcon fontSize="small" />
</IconButton>

{/* Emoji Picker */}
{showEmojiPicker && (
  <Box
    sx={{
      position: "absolute",
      bottom: "calc(100% + 8px)",
      left: { xs: 8, sm: 10 },
      right: { xs: 8, sm: "auto" },
      zIndex: 10,
      boxShadow: "0px 4px 12px rgba(0,0,0,0.15)",
      borderRadius: "12px",
      overflow: "hidden",
    }}
  >
    <EmojiPicker
      onEmojiClick={handleEmojiClick}
      width="100%"
      height={380}
      lazyLoadEmojis
      previewConfig={{ showPreview: false }}
      style={{ minWidth: "min(350px, calc(100vw - 16px))" }}
    />
  </Box>
)}

{/* Attachment button */}
<IconButton
  onClick={handleFileOpen}
  size="small"
  sx={{
    mr: 0.5,
    color: "text.secondary",
    transform: "rotate(30deg)",
  }}
>
  <AttachFileIcon fontSize="small" />
</IconButton>


    <InputBox
  placeholder="Type a message..."
  value={message}
  onChange={messageOnChange}
  sx={{
    flex: 1,
    ml: 0.5, // space between icon & text
    fontSize: "0.95rem",
    padding: "0.65rem 0.80rem",// ⬅ reduce vertical & horizontal padding
    borderRadius: "20px",
    backgroundColor: "#f5f5f5",
  }}
/>

  </Box>

  {/* Send button */}
    <IconButton
  type="submit"
  sx={{
    backgroundColor: orange,
    color: "white",
    ml:1,
    width: 48,
    height: 48,
    borderRadius: "50%", // makes it round
    boxShadow: "0 4px 6px rgba(0, 0, 0, 0.15)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease-in-out",
    "&:hover": {
      bgcolor: "error.dark",
      transform: "scale(1.08)",
    },
    "&:active": {
      transform: "scale(0.95)",
    },
    "&:focus": {
      outline: "none",
      boxShadow: `0 0 0 3px rgba(255, 165, 0, 0.4)`,
    },
  }}
>
  <SendIcon fontSize="small" />
</IconButton>

</Stack>


    </form>
    <FileMenu anchorE1 = {fileMenuAnchor} chatId ={chatId} />

    {/* Per-message menu (arrow button or right-click) */}
    <Menu
      open={!!messageMenu}
      onClose={closeMessageMenu}
      anchorReference="anchorPosition"
      anchorPosition={messageMenu?.position}
    >
      <MenuItem
        onClick={() => {
          toggleSelect(messageMenu.message);
          closeMessageMenu();
        }}
      >
        Select
      </MenuItem>
      <MenuItem
        onClick={() => {
          setDeleteTargets([messageMenu.message]);
          closeMessageMenu();
        }}
        sx={{ color: "error.main" }}
      >
        Delete
      </MenuItem>
    </Menu>

    <DeleteMessagesDialog
      open={!!deleteTargets}
      count={deleteTargets?.length || 0}
      canDeleteForEveryone={canDeleteForEveryone}
      isLoading={isDeleting}
      onClose={() => setDeleteTargets(null)}
      onDelete={handleDelete}
    />

    </Fragment>
  );
};

export default AppLayout()(Chat);

// Sticky day label between messages, like WhatsApp: Today / Yesterday / Monday / 12 December 2026
const DateChip = ({ date }) => {
  const m = moment(date);
  const label = m.isSame(moment(), "day")
    ? "Today"
    : m.isSame(moment().subtract(1, "day"), "day")
    ? "Yesterday"
    : m.isAfter(moment().subtract(6, "days"))
    ? m.format("dddd")
    : m.format(m.isSame(moment(), "year") ? "D MMMM" : "D MMMM YYYY");
  return (
    <Box sx={{ position: "sticky", top: 6, zIndex: 3, display: "flex", justifyContent: "center", my: 1, pointerEvents: "none" }}>
      <Box
        sx={{
          px: 1.5,
          py: 0.5,
          borderRadius: "8px",
          bgcolor: "#ffffff",
          color: "#54656f",
          fontSize: 12.5,
          fontWeight: 500,
          boxShadow: "0 1px 0.5px rgba(11,20,26,0.13)",
        }}
      >
        {label}
      </Box>
    </Box>
  );
};
