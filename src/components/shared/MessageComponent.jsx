import { Box, Typography } from "@mui/material";
import React, { memo } from "react";
import { liteBlue } from "../../constants/color";
import moment from "moment";
import { fileFormat } from "../../lib/features";
import RenderAttachment from "./RenderAttachment";
import {motion} from "framer-motion";

const MessageComponent = ({ message, user}) => {
  const {sender, content, attachments = [], createdAt} = message;
 const sameSender = sender?._id === user?._id;

 const timeAgo = moment(createdAt).fromNow()
  
  return (
 <motion.div 
 initial={{ opacity: 0, x: "-100%"}}
 whileInView={{ opacity:1, x:0 }}

    style={{
        alignSelf: sameSender ? "flex-end" : "flex-start",
        backgroundColor: sameSender ? "#DCF8C6" : "#E5E5EA", // Soft green for sender, light gray for receiver
        color: "black",
        borderRadius: "12px", // Rounded corners for a modern look
        padding: "8px 16px",  // More generous padding for better spacing
        maxWidth: "80%",      // Limit width to prevent overflowing
        boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)", // Subtle shadow for depth
        fontSize: "14px",     // Font size for readability
        wordWrap: "break-word", // Ensures text doesn't overflow
        marginBottom: "8px",  // Spacing between messages
    }}
>
      {
          !sameSender && <Typography color={liteBlue} fontWeight={"600"} variant="caption">{sender.name}</Typography>
      }
      {
        content && <Typography>{content}</Typography>
      }

      {
        attachments.length > 0 && attachments.map((attachment,index) => {
          const url = attachment.url;
          const file = fileFormat(url);

          return (
            <Box key={index}>
              <a
              href={url}
              target="_blank"
              download
              style={{
                color: "black",
              }}>
                {RenderAttachment(file , url)}
              </a>
            </Box>
          )
        })
      }
      <Typography variant="caption" color={"text.secondary"}>{timeAgo}</Typography>
    </motion.div>
      

  );
};

export default memo(MessageComponent);
