// import { Stack } from "@mui/material";
// import React from "react";
// import ChatItem from "../shared/ChatItem";

// const ChatList = ({
//     w = "100%",
//     chats = [],
//     chatId,
//     onlineUsers = [],
//     newMessagesAlert = [
//         {
//             chatId: "",
//             count: 0,
//         },
//     ],
//     handleDeleteChat,
// }) => {
//   return (
    
//         <Stack width={w} direction={"column"}
//         overflow={"auto"}
//         height={"100%"}
//         >
//             {chats?.map((data,index) =>{

//                 const {avatar, _id, name, groupChat, members } = data;

//                 const newMessageAlert = newMessagesAlert.find(
//                     ({chatId}) =>chatId === _id
//                 );
//                 const isOnline = members?.some((member) => 
//                     onlineUsers.includes(member));

//                 return (
//                 <ChatItem 
//                 index ={index}
//                 newMessageAlert={newMessageAlert}
//                  isOnline={isOnline}
//                  avatar = {avatar}
//                  name={name}
//                  _id={_id}
//                  key={_id}
//                  groupChat={groupChat}
//                  sameSender={chatId === _id}
//                  handleDeleteChat={handleDeleteChat}
//                  />
//                 );

//             })}

//         </Stack>
      
//   );
// };

// export default ChatList;



import { Stack, Typography, Box } from "@mui/material";
import React from "react";
import ChatItem from "../shared/ChatItem";
import { People } from "@mui/icons-material";

const ChatList = ({
  w = "100%",
  chats = [],
  chatId,
  onlineUsers = [],
  newMessagesAlert = [
    {
      chatId: "",
      count: 0,
    },
  ],
  handleDeleteChat,
}) => {
  const hasChats = chats?.length > 0;

  return (
    <Stack
      width={w}
      direction={"column"}
      overflow={"auto"}
      height={"100%"}
      alignItems={!hasChats ? "center" : "stretch"}
      justifyContent={!hasChats ? "center" : "flex-start"}
      sx={{
        background: "linear-gradient(180deg, #2c2c54, #474787)", // nice gradient like your groups page
        color: "#fff",
        borderRadius: "8px",
        p: hasChats ? 0 : 3,
      }}
    >
      {hasChats ? (
        chats.map((data, index) => {
          const { avatar, _id, name, groupChat, members } = data;

          const newMessageAlert = newMessagesAlert.find(
            ({ chatId: cId }) => cId === _id
          );
          const isOnline = members?.some((member) =>
            onlineUsers.includes(member)
          );

          return (
            <ChatItem
              index={index}
              newMessageAlert={newMessageAlert}
              isOnline={isOnline}
              avatar={avatar}
              name={name}
              _id={_id}
              key={_id}
              groupChat={groupChat}
              sameSender={chatId === _id}
              handleDeleteChat={handleDeleteChat}
            />
          );
        })
      ) : (
        // Empty State (when no friends yet)
        <Box textAlign="center">
          <People sx={{ fontSize: 50, mb: 1, opacity: 0.6 }} />
          <Typography variant="h6" sx={{ opacity: 0.8 }}>
            No friends yet
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.6 }}>
            Add a friend to start chatting instantly
          </Typography>
        </Box>
      )}
    </Stack>
  );
};

export default ChatList;
