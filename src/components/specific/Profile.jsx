import { Avatar, Stack, Typography, Box } from "@mui/material";
import React from "react";
import {
  Face as FaceIcon,
  AlternateEmail as UserNameIcon,
  CalendarMonth as CalenderIcon,
} from "@mui/icons-material";
import moment from "moment";
import { transformImage } from "../../lib/features";

const Profile = ({ user }) => {
  return (
    <Stack spacing={"1rem"} direction={"column"} alignItems={"center"}>
      {/* Avatar */}
      <Avatar
        src={transformImage(user?.avatar?.url)}
        sx={{
          width: { md: 110, lg: 140 },
          height: { md: 110, lg: 140 },
          flexShrink: 0,
          objectFit: "cover",
          border: "4px solid #ffffff",
          boxShadow: "0px 6px 20px rgba(0,0,0,0.25)",
        }}
      />

      {/* Info Cards */}
      <ProfileCard heading="Bio" text={user?.bio} />
      <ProfileCard
        heading="Username"
        text={user?.username}
        Icon={<UserNameIcon fontSize="small" />}
      />
      <ProfileCard
        heading="Name"
        text={user?.name}
        Icon={<FaceIcon fontSize="small" />}
      />
      <ProfileCard
        heading="Joined"
        text={moment(user?.createdAt).fromNow()}
        Icon={<CalenderIcon fontSize="small" />}
      />
    </Stack>
  );
};

const ProfileCard = ({ text, Icon, heading }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: "0.8rem",
      p: "0.6rem 1rem",
      borderRadius: "12px",
      bgcolor: "rgba(255,255,255,0.05)",
      border: "1px solid rgba(255,255,255,0.1)",
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
      transition: "all 0.3s ease",
      width: "100%",
      maxWidth: "260px",
      "&:hover": {
        transform: "translateY(-2px)",
        boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
        bgcolor: "rgba(255,255,255,0.08)",
      },
    }}
  >
    {Icon && <Box sx={{ color: "#00bcd4" }}>{Icon}</Box>}
    <Stack sx={{ flex: 1, textAlign: "left" }}>
      <Typography variant="body2" sx={{ fontWeight: 600, color: "#f5f5f5" }}>
        {text || "N/A"}
      </Typography>
      <Typography color="rgba(200,200,200,0.7)" variant="caption">
        {heading}
      </Typography>
    </Stack>
  </Box>
);

export default Profile;
