// import { useFetchData } from "6pp";
// import {
//   AdminPanelSettings as AdminPanelSettingsIcon,
//   Group as GroupIcon,
//   Message as MessageIcon,
//   Notifications as NotificationsIcon,
//   Person as PersonIcon,
// } from "@mui/icons-material";
// import {
//   Box,
//   Container,
//   Paper,
//   Skeleton,
//   Stack,
//   Typography,
// } from "@mui/material";
// import moment from "moment";
// import React from "react";
// import AdminLayout from "../../components/layout/AdminLayout";
// import { DoughnutChart, LineChart } from "../../components/specific/Charts";
// import {
//   CurveButton,
//   SearchField,
// } from "../../components/styles/StyleComponents";
// import { matBlack } from "../../constants/color";
// import { server } from "../../constants/config";
// import { useErrors } from "../../hooks/hook";

// const Dashboard = () => {
//   const { loading, data, error } = useFetchData(
//     `${server}/api/v1/admin/stats`,
//     "dashboard-stats"
//   );

//   const { stats } = data || {};

//   useErrors([
//     {
//       isError: error,
//       error: error,
//     },
//   ]);

//   const Appbar = (
//     <Paper
//       elevation={3}
//       sx={{ padding: "2rem", margin: "2rem 0", borderRadius: "1rem" }}
//     >
//       <Stack direction={"row"} alignItems={"center"} spacing={"1rem"}>
//         <AdminPanelSettingsIcon sx={{ fontSize: "3rem" }} />

//         <SearchField placeholder="Search..." />

//         <CurveButton>Search</CurveButton>
//         <Box flexGrow={1} />
//         <Typography
//           display={{
//             xs: "none",
//             lg: "block",
//           }}
//           color={"rgba(0,0,0,0.7)"}
//           textAlign={"center"}
//         >
//           {moment().format("dddd, D MMMM YYYY")}
//         </Typography>

//         <NotificationsIcon />
//       </Stack>
//     </Paper>
//   );

//   const Widgets = (
//     <Stack
//       direction={{
//         xs: "column",
//         sm: "row",
//       }}
//       spacing="2rem"
//       justifyContent="space-between"
//       alignItems={"center"}
//       margin={"2rem 0"}
//     >
//       <Widget title={"Users"} value={stats?.usersCount} Icon={<PersonIcon />} />
//       <Widget
//         title={"Chats"}
//         value={stats?.totalChatsCount}
//         Icon={<GroupIcon />}
//       />
//       <Widget
//         title={"Messages"}
//         value={stats?.messagesCount}
//         Icon={<MessageIcon />}
//       />
//     </Stack>
//   );

//   return (
//     <AdminLayout>
//       {loading ? (
//         <Skeleton height={"100vh"} />
//       ) : (
//         <Container component={"main"}>
//           {Appbar}

//           <Stack
//             direction={{
//               xs: "column",
//               lg: "row",
//             }}
//             flexWrap={"wrap"}
//             justifyContent={"center"}
//             alignItems={{
//               xs: "center",
//               lg: "stretch",
//             }}
//             sx={{ gap: "2rem" }}
//           >
//             <Paper
//               elevation={3}
//               sx={{
//                 padding: "2rem 3.5rem",
//                 borderRadius: "1rem",
//                 width: "100%",
//                 maxWidth: "45rem",
//               }}
//             >
//               <Typography margin={"2rem 0"} variant="h4">
//                 Last Messages
//               </Typography>

//               <LineChart value={stats?.messagesChart || []} />
//             </Paper>

//             <Paper
//               elevation={3}
//               sx={{
//                 padding: "1rem ",
//                 borderRadius: "1rem",
//                 display: "flex",
//                 justifyContent: "center",
//                 alignItems: "center",
//                 width: { xs: "100%", sm: "50%" },
//                 position: "relative",
//                 maxWidth: "25rem",
//               }}
//             >
//               <DoughnutChart
//                 labels={["Single Chats", "Group Chats"]}
//                 value={[
//                   stats?.totalChatsCount - stats?.groupsCount || 0,
//                   stats?.groupsCount || 0,
//                 ]}
//               />

//               <Stack
//                 position={"absolute"}
//                 direction={"row"}
//                 justifyContent={"center"}
//                 alignItems={"center"}
//                 spacing={"0.5rem"}
//                 width={"100%"}
//                 height={"100%"}
//               >
//                 <GroupIcon /> <Typography>Vs </Typography>
//                 <PersonIcon />
//               </Stack>
//             </Paper>
//           </Stack>

//           {Widgets}
//         </Container>
//       )}
//     </AdminLayout>
//   );
// };

// const Widget = ({ title, value, Icon }) => (
//   <Paper
//     elevation={3}
//     sx={{
//       padding: "2rem",
//       margin: "2rem 0",
//       borderRadius: "1.5rem",
//       width: "20rem",
//     }}
//   >
//     <Stack alignItems={"center"} spacing={"1rem"}>
//       <Typography
//         sx={{
//           color: "rgba(0,0,0,0.7)",
//           borderRadius: "50%",
//           border: `5px solid ${matBlack}`,
//           width: "5rem",
//           height: "5rem",
//           display: "flex",
//           justifyContent: "center",
//           alignItems: "center",
//         }}
//       >
//         {value}
//       </Typography>
//       <Stack direction={"row"} spacing={"1rem"} alignItems={"center"}>
//         {Icon}
//         <Typography>{title}</Typography>
//       </Stack>
//     </Stack>
//   </Paper>
// );

// export default Dashboard;


import { useFetchData } from "6pp";
import {
  AdminPanelSettings as AdminPanelSettingsIcon,
  Group as GroupIcon,
  Message as MessageIcon,
  Notifications as NotificationsIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import {
  Box,
  Container,
  Paper,
  Skeleton,
  Stack,
  Typography,
  IconButton,
} from "@mui/material";
import moment from "moment";
import React from "react";
import AdminLayout from "../../components/layout/AdminLayout";
import { DoughnutChart, LineChart } from "../../components/specific/Charts";
import {
  CurveButton,
  SearchField,
} from "../../components/styles/StyleComponents";
import { matBlack } from "../../constants/color";
import { server } from "../../constants/config";
import { useErrors } from "../../hooks/hook";

const Dashboard = () => {
  const { loading, data, error } = useFetchData(
    `${server}/api/v1/admin/stats`,
    "dashboard-stats"
  );

  const { stats } = data || {};

  useErrors([
    {
      isError: error,
      error: error,
    },
  ]);

  const Appbar = (
    <Paper
      elevation={2}
      sx={{
        padding: "1.5rem 2rem",
        margin: "2rem 0",
        borderRadius: "1rem",
        background: "linear-gradient(90deg, #1976d2 0%, #2196f3 100%)",
        color: "white",
      }}
    >
      <Stack direction={"row"} alignItems={"center"} spacing={"1.5rem"}>
        <AdminPanelSettingsIcon sx={{ fontSize: "2.5rem" }} />

        <SearchField
          placeholder="Search..."
          sx={{
            flex: 1,
            background: "white",
            borderRadius: "0.5rem",
            "& input": { padding: "0.5rem" },
          }}
        />

        <CurveButton
          sx={{
            background: "white",
            color: "#1976d2",
            fontWeight: 600,
            px: "1.5rem",
          }}
        >
          Search
        </CurveButton>

        <Box flexGrow={1} />
        <Typography
          display={{
            xs: "none",
            lg: "block",
          }}
          fontWeight={500}
        >
          {moment().format("dddd, D MMMM YYYY")}
        </Typography>

        <IconButton sx={{ color: "white" }}>
          <NotificationsIcon />
        </IconButton>
      </Stack>
    </Paper>
  );

  const Widgets = (
    <Stack
      direction={{
        xs: "column",
        sm: "row",
      }}
      spacing="2rem"
      justifyContent="space-between"
      alignItems={"center"}
      margin={"2rem 0"}
    >
      <Widget title={"Users"} value={stats?.usersCount} Icon={<PersonIcon />} color="#1976d2" />
      <Widget title={"Chats"} value={stats?.totalChatsCount} Icon={<GroupIcon />} color="#9c27b0" />
      <Widget title={"Messages"} value={stats?.messagesCount} Icon={<MessageIcon />} color="#2e7d32" />
    </Stack>
  );

  return (
    <AdminLayout>
      {loading ? (
        <Skeleton height={"100vh"} />
      ) : (
        <Container component={"main"}>
          {Appbar}

          <Stack
            direction={{
              xs: "column",
              lg: "row",
            }}
            flexWrap={"wrap"}
            justifyContent={"center"}
            alignItems={{
              xs: "center",
              lg: "stretch",
            }}
            sx={{ gap: "2rem" }}
          >
            <Paper
              elevation={3}
              sx={{
                p: 3,
                borderRadius: "1rem",
                width: "100%",
                maxWidth: "45rem",
              }}
            >
              <Typography
                variant="h5"
                fontWeight={700}
                gutterBottom
                sx={{ color: "primary.main" }}
              >
                📈 Last Messages
              </Typography>

              <LineChart value={stats?.messagesChart || []} />
            </Paper>

            <Paper
              elevation={3}
              sx={{
                p: 2,
                borderRadius: "1rem",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: { xs: "100%", sm: "50%" },
                position: "relative",
                maxWidth: "25rem",
              }}
            >
              <DoughnutChart
                labels={["Single Chats", "Group Chats"]}
                value={[
                  stats?.totalChatsCount - stats?.groupsCount || 0,
                  stats?.groupsCount || 0,
                ]}
              />

              <Stack
                position={"absolute"}
                direction={"row"}
                justifyContent={"center"}
                alignItems={"center"}
                spacing={"0.5rem"}
                width={"100%"}
                height={"100%"}
              >
                <GroupIcon color="secondary" />{" "}
                <Typography fontWeight={600}>Vs</Typography>
                <PersonIcon color="primary" />
              </Stack>
            </Paper>
          </Stack>

          {Widgets}
        </Container>
      )}
    </AdminLayout>
  );
};

const Widget = ({ title, value, Icon, color }) => (
  <Paper
    elevation={4}
    sx={{
      p: "2rem",
      borderRadius: "1.5rem",
      width: "20rem",
      textAlign: "center",
      transition: "all 0.3s ease",
      "&:hover": {
        transform: "translateY(-5px)",
        boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
      },
    }}
  >
    <Stack alignItems={"center"} spacing={"1.2rem"}>
      <Box
        sx={{
          color: color,
          borderRadius: "50%",
          border: `4px solid ${color}`,
          width: "5rem",
          height: "5rem",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontWeight: 700,
          fontSize: "1.2rem",
        }}
      >
        {value}
      </Box>
      <Stack direction={"row"} spacing={"0.7rem"} alignItems={"center"}>
        <Box sx={{ color }}>{Icon}</Box>
        <Typography fontWeight={600}>{title}</Typography>
      </Stack>
    </Stack>
  </Paper>
);

export default Dashboard;
