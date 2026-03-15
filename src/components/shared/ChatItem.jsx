import React, { memo } from "react";
import { Link } from "../styles/StyleComponents";
import { Box, Stack, Typography } from "@mui/material";
import AvatarCard from "./AvatarCard";
import {motion} from"framer-motion";

const ChatItem = ({
  avatar =[],
  name,
  _id,
  groupChat = false,
  sameSender,
  isOnline,
  newMessageAlert,
  index = 0,
  handleDeleteChat,

}) => {
  return <Link 
  sx={{
    padding:"0"
  }}
  to ={`/chat/${_id}`} onContextMenu={(e) => handleDeleteChat(e, _id, groupChat)}
  >
  <motion.div
  initial={{ opacity:0, y: "-100%" }}
  whileInView={{opacity: 1, y: 0 }}
  transition={{ delay: index * 0.17 }}
   viewport={{ once: true }}
    style={{
        display: "flex",
        alignItems: "center",
        padding: "1.5rem", // Increased padding for a more spacious layout
        background: sameSender
            ? "linear-gradient(135deg, #000000, #434343)" // Gradient for same sender
            : "linear-gradient(135deg, #f5f5f5, #ffffff)", // Lighter gradient for others
        color: sameSender ? "white" : "black",
        borderRadius: "12px", // Rounded corners for a smoother appearance
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)", // Subtle shadow for depth
        position: "relative",
        transition: "transform 0.3s ease, background-color 0.3s ease", // Smooth transition for interactivity
        maxWidth: "100%", // Responsive to parent container width
        cursor: "pointer",
    }}
    onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.02)"} // Slight scale on hover
    onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
>
      
        <AvatarCard avatar={avatar} />

      <Stack>
        <Typography>{name}</Typography>
        {
            newMessageAlert && (
              <Typography>{newMessageAlert.count} New Message </Typography>
            )

        }
      </Stack>

     { isOnline && (

      <Box
         sx={{
          width: "10px",
          height: "10px",
          borderRadius: "50%",
          backgroundColor: "green",
          position: "absolute",
          top: "50%",
          right: "1rem",
          transform: "translateY(-50%)",
         }}
         />

     )


}

    </motion.div>

  </Link>
};

export default memo(ChatItem);
