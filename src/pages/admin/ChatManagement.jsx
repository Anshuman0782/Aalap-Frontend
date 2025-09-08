import { useFetchData } from "6pp";
import {
  Avatar,
  Skeleton,
  Stack,
  Box,
  Typography,
  Paper,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import AvatarCard from "../../components/shared/AvatarCard";
import Table from "../../components/shared/Table";
import { server } from "../../constants/config";
import { useErrors } from "../../hooks/hook";
import { transformImage } from "../../lib/features";

const columns = [
  {
    field: "id",
    headerName: "Chat ID",
    headerClassName: "table-header",
    width: 220,
  },
  {
    field: "avatar",
    headerName: "Avatar",
    headerClassName: "table-header",
    width: 160,
    renderCell: (params) => (
      <Box display="flex" justifyContent="center" width="100%">
        <AvatarCard avatar={params.row.avatar} />
      </Box>
    ),
  },
  {
    field: "name",
    headerName: "Chat Name",
    headerClassName: "table-header",
    width: 260,
  },
  {
    field: "groupChat",
    headerName: "Type",
    headerClassName: "table-header",
    width: 120,
    renderCell: (params) =>
      params.row.groupChat ? (
        <Typography color="primary" fontWeight={600}>
          Group
        </Typography>
      ) : (
        <Typography color="text.secondary">Private</Typography>
      ),
  },
  {
    field: "totalMembers",
    headerName: "Members",
    headerClassName: "table-header",
    width: 130,
  },
  {
    field: "members",
    headerName: "Members Avatars",
    headerClassName: "table-header",
    width: 420,
    renderCell: (params) => (
      <AvatarCard max={6} avatar={params.row.members} />
    ),
  },
  {
    field: "totalMessages",
    headerName: "Messages",
    headerClassName: "table-header",
    width: 140,
  },
  {
    field: "creator",
    headerName: "Created By",
    headerClassName: "table-header",
    width: 260,
    renderCell: (params) => (
      <Stack
        direction="row"
        alignItems="center"
        spacing={1.5}
        sx={{ minWidth: "200px" }}
      >
        <Avatar
          alt={params.row.creator.name}
          src={params.row.creator.avatar}
          sx={{ width: 36, height: 36 }}
        />
        <Typography variant="body2" fontWeight={500}>
          {params.row.creator.name}
        </Typography>
      </Stack>
    ),
  },
];

const ChatManagement = () => {
  const { loading, data, error } = useFetchData(
    `${server}/api/v1/admin/chats`,
    "dashboard-chats"
  );

  useErrors([
    {
      isError: error,
      error: error,
    },
  ]);

  const [rows, setRows] = useState([]);

  useEffect(() => {
    if (data) {
      setRows(
        data.chats.map((i) => ({
          ...i,
          id: i._id,
          avatar: i.avatar.map((i) => transformImage(i, 50)),
          members: i.members.map((i) => transformImage(i.avatar, 50)),
          creator: {
            name: i.creator.name,
            avatar: transformImage(i.creator.avatar, 50),
          },
        }))
      );
    }
  }, [data]);

  return (
    <AdminLayout>
      {loading ? (
        <Skeleton height={"100vh"} />
      ) : (
        <Paper
          elevation={2}
          sx={{
            p: 3,
            borderRadius: 3,
            background: "#fafafa",
          }}
        >
          <Typography
            variant="h5"
            fontWeight={700}
            gutterBottom
            sx={{ color: "primary.main", mb: 3 }}
          >
            📋 All Chats
          </Typography>
          <Table columns={columns} rows={rows} />
        </Paper>
      )}
    </AdminLayout>
  );
};

export default ChatManagement;
