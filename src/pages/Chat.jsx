import React, { Fragment, useCallback, useEffect } from "react";
import AppLayout from "../components/layout/AppLayout";
import { IconButton, Skeleton, Stack } from "@mui/material";
import { useRef } from "react";
import { AttachFile as AttachFileIcon, Send as SendIcon } from "@mui/icons-material";
import { grayColor, orange } from "../constants/color";
import { InputBox } from "../components/styles/StyleComponents";
import FileMenu from "../components/dialogs/FileMenu";
import MessageComponent from "../components/shared/MessageComponent";
import { getSocket } from "../socket";
import { useState } from "react";
import { ALERT, CHAT_JOINED, CHAT_LEAVED, NEW_MESSAGE, START_TYPING, STOP_TYPING } from "../constants/events";
import { useChatDetailsQuery, useGetMessagesQuery } from "../redux/api/api";
import { useErrors, useSocketEvents } from "../hooks/hook";
import { useInfiniteScrollTop } from "6pp";
import { useDispatch } from "react-redux";
import { setIsFileMenu } from "../redux/reducers/misc";
import { removeNewMessagesAlert } from "../redux/reducers/chat";
import { TypingLoader } from "../components/layout/Loaders";
import { useNavigate } from "react-router-dom";
import { Box } from "@mui/material";


const Chat = ({chatId, user }) => {
  const socket = getSocket();
  const dispatch = useDispatch(); 
  const navigate = useNavigate();

  const containerRef = useRef(null);
  const bottomRef = useRef(null);
 
 

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [page, setPage ] = useState(1);
  const [fileMenuAnchor, setFileMenuAnchor ] = useState(null);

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


  const submitHandler = (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    socket.emit(NEW_MESSAGE,{ chatId, members,message});
    setMessage("");
  };

  useEffect(() => {
    socket.emit(CHAT_JOINED, { userId: user._id, members });

    dispatch(removeNewMessagesAlert(chatId));

    return () => {
      setMessages([]);
      setMessage("");
      setOldMessages([]);
      setPage(1);
      socket.emit(CHAT_LEAVED, { userId: user._id, members });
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
   [STOP_TYPING]: stopTypingListener 

 
  };

 useSocketEvents(socket, eventHandler);

  useErrors(errors);
  const allMessages = [...oldMessages, ...messages ];

  return chatDetails.isLoading ? ( <Skeleton /> ) : (
    <Fragment>
    <Stack
      ref ={containerRef}
      boxSizing={"border-box"}
      padding={"1rem"}
      spacing={"1rem"}
      bgcolor={grayColor}
      height={"90%"}
      sx={{
        overflowX:"hidden",
        overflowY: "auto",
      }}
      
      >

       { allMessages.map((i) => (
              <MessageComponent key ={i._id} 
              message ={i} 
              user={user}
               />    

            )) }

            {userTyping && <TypingLoader />}

            <div ref={bottomRef}/>

    </Stack>
    <form
    style={{
      height: "10%",
    }}
     onSubmit={submitHandler}
    >

      {/* <Stack direction={"row"}
       height={"100%"}
       padding={"1rem"}
       alignContent={"center"}
       position={"relative"}>
        <IconButton sx={{
          position:"absolute",
          left:"1.5rem",
          rotate: "30deg",
        }}
        onClick={handleFileOpen}
        >
          <AttachFileIcon />
        </IconButton>
        <InputBox placeholder="Type Message Here..." value={message}
         onChange={messageOnChange}
         />
        <IconButton 
    type="submit" 
    sx={{
       
        backgroundColor: orange,
        color: 'white', // Ensure 'white' is in quotes
        marginLeft: "1rem",
        padding: "1.1rem",
        borderRadius: "8px", // Rounded corners for a softer look
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)", // Slight shadow for depth
        transition: "background-color 0.3s, transform 0.3s", // Smooth transition for hover
        "&:hover": {
            bgcolor: "error.dark",
            transform: "scale(1.05)", // Slightly enlarge on hover
        },
        "&:active": {
            transform: "scale(0.95)", // Slightly shrink when active
        },
        "&:focus": {
            outline: "none", // Remove default focus outline
            boxShadow: `0 0 0 3px rgba(255, 165, 0, 0.5)` // Focus ring for accessibility
        },
    }}
>
    
      
          <SendIcon />
        </IconButton>
      </Stack> */}





<Stack
  direction="row"
  alignItems="center"
  spacing={1.5}
  sx={{
    width: "100%",
    px: { xs: 1, sm: 2 },
    py: 1,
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
      py: 0.5,
      boxShadow: "inset 0 1px 2px rgba(0,0,0,0.1)",
    }}
  >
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
    padding: "0.7rem 0.85rem",// ⬅ reduce vertical & horizontal padding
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

    </Fragment>
  );
};

export default AppLayout()(Chat);


