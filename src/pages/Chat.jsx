import moment from "moment";
import { chatTheme } from "../constants/chatTheme";
import React, { Fragment, useCallback, useEffect, useMemo } from "react";
import AppLayout from "../components/layout/AppLayout";
import { IconButton, Menu, MenuItem, Skeleton, Stack, Tooltip, Typography } from "@mui/material";
import { useRef } from "react";
import { AttachFile as AttachFileIcon, Send as SendIcon, EmojiEmotions as EmojiIcon, Keyboard as KeyboardIcon, Close as CloseIcon, Delete as DeleteIcon, Reply as ReplyIcon } from "@mui/icons-material";
import ReplyQuote from "../components/shared/ReplyQuote";
import { ChatScreenSkeleton, MessagesSkeleton } from "../components/layout/Skeletons";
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
import EmojiPanel from "../components/shared/EmojiPanel";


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

  // ---- Replies ----
  const [replyingTo, setReplyingTo] = useState(null); // quote shape: { _id, sender, content, attachment, deleted }
  const [highlightedId, setHighlightedId] = useState(null);
  const inputRef = useRef(null);
  const emojiButtonRef = useRef(null);
  const highlightTimer = useRef(null);

  const startReply = useCallback((msg) => {
    if (!msg?._id || msg.deletedForEveryone) return;
    setReplyingTo({
      _id: msg._id,
      sender: msg.sender,
      content: msg.content || "",
      attachment: msg.attachments?.[0] || null,
      deleted: false,
    });
    setTimeout(() => inputRef.current?.focus(), 0);
  }, []);

  // Tap a quote to jump to the original message
  const jumpToMessage = useCallback((id) => {
    const el = document.getElementById(`msg-${id}`);
    if (!el) {
      toast("That message is further up. Scroll up to load older messages.");
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedId(String(id));
    clearTimeout(highlightTimer.current);
    highlightTimer.current = setTimeout(() => setHighlightedId(null), 1600);
  }, []);
  useEffect(() => () => clearTimeout(highlightTimer.current), []);


  // ---- Message selection / delete ----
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

  // Insert the emoji where the cursor is and keep the panel open
  const insertEmoji = (emoji) => {
    const el = inputRef.current;
    const start = el?.selectionStart ?? message.length;
    const end = el?.selectionEnd ?? message.length;
    const next = message.slice(0, start) + emoji + message.slice(end);
    setMessage(next);
    requestAnimationFrame(() => {
      if (!el) return;
      const pos = start + emoji.length;
      // Don't pop up the phone keyboard over the panel
      if (window.matchMedia("(pointer: fine)").matches) el.focus();
      el.setSelectionRange?.(pos, pos);
    });
  };

  const closeEmoji = useCallback(() => setShowEmojiPicker(false), []);
  const toggleEmojiPicker = () => {
    setShowEmojiPicker((prev) => {
      if (prev) setTimeout(() => inputRef.current?.focus(), 0);
      return !prev;
    });
  };


  const submitHandler = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    socket.emit(NEW_MESSAGE, { chatId, message, replyTo: replyingTo?._id });
    setMessage("");
    setReplyingTo(null);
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
      setReplyingTo(null);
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

  return chatDetails.isLoading ? ( <ChatScreenSkeleton /> ) : (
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
          background: "linear-gradient(90deg, #1e1e3f, #3b3b72)",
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
        {selectedIds.length === 1 && (() => {
          const only = allMessages.find((m) => String(m._id) === selectedIds[0]);
          return only && !only.deletedForEveryone ? (
            <Tooltip title="Reply">
              <IconButton
                onClick={() => {
                  startReply(only);
                  exitSelection();
                }}
                sx={{ color: "white" }}
              >
                <ReplyIcon />
              </IconButton>
            </Tooltip>
          ) : null;
        })()}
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
        // Aalap wallpaper: soft lavender with a fine dot grid
        bgcolor: chatTheme.wallpaper,
        backgroundImage: chatTheme.wallpaperPattern,
        backgroundSize: chatTheme.wallpaperSize,
      }}
      
      >

       {oldMessageChunk.isLoading && page === 1 && allMessages.length === 0 && <MessagesSkeleton />}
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
                    onReply={startReply}
                    onJumpTo={jumpToMessage}
                    highlighted={highlightedId === String(i._id)}
                    firstInGroup={!sameRun}
                    showName={!!currentChat?.groupChat && !sameRun && String(i.sender?._id) !== String(user?._id)}
                    showAvatar={!!currentChat?.groupChat}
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

{/* Replying-to bar above the message box */}
{replyingTo && (
  <Stack
    direction="row"
    alignItems="center"
    spacing={1}
    sx={{
      px: { xs: 1.25, sm: 2 },
      pt: 1,
      pb: 0.5,
      bgcolor: "background.paper",
      borderTop: "1px solid rgba(59,59,114,0.12)",
    }}
  >
    <ReplyIcon sx={{ color: chatTheme.accent, flexShrink: 0 }} />
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <ReplyQuote reply={replyingTo} myId={user?._id} inComposer onClick={() => jumpToMessage(replyingTo._id)} />
    </Box>
    <IconButton size="small" aria-label="Cancel reply" onClick={() => setReplyingTo(null)}>
      <CloseIcon fontSize="small" />
    </IconButton>
  </Stack>
)}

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
    borderTop: replyingTo ? "none" : "1px solid rgba(0,0,0,0.1)",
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

{/* Emoji button + panel */}
<IconButton
  ref={emojiButtonRef}
  onClick={toggleEmojiPicker}
  size="small"
  aria-label={showEmojiPicker ? "Show keyboard" : "Emoji"}
  sx={{
    mr: 0.5,
    color: showEmojiPicker ? chatTheme.accent : "text.secondary",
    transition: "color .15s, transform .15s",
    "&:hover": { transform: "scale(1.1)" },
  }}
>
  {showEmojiPicker ? <KeyboardIcon fontSize="small" /> : <EmojiIcon fontSize="small" />}
</IconButton>
<EmojiPanel open={showEmojiPicker} onPick={insertEmoji} onClose={closeEmoji} toggleRef={emojiButtonRef} />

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
  ref={inputRef}
  placeholder="Type a message..."
  value={message}
  onChange={messageOnChange}
  onKeyDown={(e) => e.key === "Escape" && setReplyingTo(null)}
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
    <FileMenu
      anchorE1={fileMenuAnchor}
      chatId={chatId}
      replyTo={replyingTo?._id}
      onSent={() => setReplyingTo(null)}
    />

    {/* Per-message menu (arrow button or right-click) */}
    <Menu
      open={!!messageMenu}
      onClose={closeMessageMenu}
      anchorReference="anchorPosition"
      anchorPosition={messageMenu?.position}
    >
      {messageMenu && !messageMenu.message.deletedForEveryone && (
        <MenuItem
          onClick={() => {
            startReply(messageMenu.message);
            closeMessageMenu();
          }}
        >
          Reply
        </MenuItem>
      )}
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

// Sticky day label between messages: Today / Yesterday / Monday / 12 December 2026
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
          px: 1.75,
          py: 0.5,
          borderRadius: "999px",
          bgcolor: "rgba(59,59,114,0.82)",
          backdropFilter: "blur(6px)",
          color: "#fff",
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: 0.3,
          boxShadow: "0 2px 6px rgba(59,59,114,0.25)",
        }}
      >
        {label}
      </Box>
    </Box>
  );
};
