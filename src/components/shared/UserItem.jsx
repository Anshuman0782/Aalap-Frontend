import {
    Add as AddIcon,
    Remove as RemoveIcon,
    HourglassTop as PendingIcon,
    MarkEmailUnread as ReceivedIcon,
} from "@mui/icons-material";
import { Avatar, IconButton, ListItem, Stack, Tooltip, Typography } from "@mui/material";
import React, { memo } from "react";
import { transformImage } from "../../lib/features";


const UserItem = ({user, handler,handlerIsLoading, isAdded = false,
    styling = {},
    requestStatus = null, // "sent" | "received" | null
 }) => {
 
    const {name, _id, avatar} = user;

    const statusButton = requestStatus && (
        <Tooltip
            title={
                requestStatus === "sent"
                    ? "Request sent - waiting for reply"
                    : "This person sent you a request - check notifications"
            }
        >
            <span>
                <IconButton
                    size="small"
                    disabled
                    sx={{
                        "&.Mui-disabled": {
                            bgcolor: requestStatus === "sent" ? "warning.light" : "info.light",
                            color: "white",
                        },
                    }}
                >
                    {requestStatus === "sent" ? <PendingIcon /> : <ReceivedIcon />}
                </IconButton>
            </span>
        </Tooltip>
    );
    return (
        <ListItem>
        <Stack 
        direction={"row"}
        alignItems={"center"}
        spacing={"1rem"}
        width={"100%"}
        {...styling}
        
        >
            <Avatar src = {transformImage(avatar)} />

            <Typography
            variant="body1"
            sx={{
                flexGrow: 1,
                display: "-webkit-box",
                WebkitLineClamp: 1,
                WebkitBoxOrient: "vertical",
                overflow:"hidden",
                textOverflow: "ellipsis",
                width: "100%",

            }}>
                {name}
                </Typography>
            {statusButton || <IconButton
            size="small"
            sx={{
                bgcolor: isAdded ? "error.main" : "primary.main",
                color: "white",
                "&:hover": {
                    bgcolor: isAdded ? "error.dark" :"primary.dark",
                },
            }}
            
            onClick={()=>handler(_id)} disabled={handlerIsLoading}>
                {
                    isAdded ? <RemoveIcon />: <AddIcon />
                }
            
            </IconButton>}
        </Stack>
    </ListItem>
    
  );
};

export default memo(UserItem);
