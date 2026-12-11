import {
  AppBar,
  Backdrop,
  Badge,
  Box,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from "@mui/material";
import { orange } from "../../constants/color";
import React, { lazy, Suspense, useState } from "react";
import {
  Add as AddIcon,
  Menu as MenuIcon,
  Search as SearchIcon,
  Group as GropIcon,
  Logout as LogoutIcon,
  InstallMobile as InstallIcon,
  Notifications as NotificationsIcon,
  SportsEsports as GamesIcon,
  Home as HomeIcon,
  MoreVert as MoreIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { clearToken } from "../../lib/authToken";
import useInstallApp from "../../hooks/useInstallApp";
import InstallAppDialog from "../dialogs/InstallAppDialog";
import { server } from "../../constants/config";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { userNotExists } from "../../redux/reducers/auth";
import {
  setIsMobile,
  setIsNewGroup,
  setIsNotification,
  setIsSearch,
} from "../../redux/reducers/misc";
import { resetNotificationCount } from "../../redux/reducers/chat";

const SearchDialog = lazy(() => import("../specific/Search"));
const NotifiationDialog = lazy(() => import("../specific/Notifications"));
const NewGroupDialog = lazy(() => import("../specific/NewGroup"));

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { isSearch, isNotification, isNewGroup } = useSelector(
    (state) => state.misc
  );
  const { notificationCount } = useSelector((state) => state.chat);

  const [moreAnchor, setMoreAnchor] = useState(null);
  const [installHelp, setInstallHelp] = useState(false);
  const installApp = useInstallApp();
  const installHandler = async () => {
    if (installApp.canInstall) await installApp.install();
    else setInstallHelp(true);
  };
  const closeMore = () => setMoreAnchor(null);
  const openSearch = () => dispatch(setIsSearch(true));

  const openNewGroup = () => {
    dispatch(setIsNewGroup(true));
  };

  const openNotification = () => {
    dispatch(setIsNotification(true));
    dispatch(resetNotificationCount());
  };

  const navigateToGroup = () => navigate("/groups");
  const navigateToEntertainment = () => navigate("/entertainment");
  const navigateToHome = () => navigate("/");

  const logoutHandler = async () => {
    try {
      const { data } = await axios.get(`${server}/api/v1/user/logout`, {
        withCredentials: true,
      });
      toast.success(data.message);
    } catch (error) {
      // Log out locally even if the server call fails
    } finally {
      clearToken();
      dispatch(userNotExists());
    }
  };

  return (
    <>
      <Box sx={{ flexShrink: 0 }} height={"4rem"}>
        <AppBar
          position="static"
          sx={{
            bgcolor: orange,
          }}
        >
          <Toolbar sx={{ minHeight: "4rem !important", px: { xs: 1.5, sm: 3 } }}>
            <Typography
              variant="h6"
              onClick={navigateToHome}
              sx={{ fontWeight: 700, letterSpacing: 0.5, cursor: "pointer", userSelect: "none" }}
            >
              Aalap
            </Typography>

            <Box sx={{ flexGrow: 1 }} />

            {/* Phones: key actions + overflow menu */}
            <Box sx={{ display: { xs: "flex", md: "none" }, alignItems: "center" }}>
              <IconBtn title="Search" icon={<SearchIcon />} onClick={openSearch} />
              <IconBtn
                title="Notifications"
                icon={<NotificationsIcon />}
                onClick={openNotification}
                value={notificationCount}
              />
              <IconBtn title="More" icon={<MoreIcon />} onClick={(e) => setMoreAnchor(e.currentTarget)} />
              <Menu
                anchorEl={moreAnchor}
                open={!!moreAnchor}
                onClose={closeMore}
                anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                transformOrigin={{ vertical: "top", horizontal: "right" }}
                PaperProps={{ sx: { minWidth: 200, borderRadius: 2 } }}
              >
                {[
                  { label: "Chats", icon: <HomeIcon />, action: navigateToHome },
                  { label: "Entertainment", icon: <GamesIcon />, action: navigateToEntertainment },
                  { label: "New Group", icon: <AddIcon />, action: openNewGroup },
                  { label: "Manage Groups", icon: <GropIcon />, action: navigateToGroup },
                  ...(installApp.available
                    ? [{ label: "Install app", icon: <InstallIcon />, action: installHandler }]
                    : []),
                  { label: "Logout", icon: <LogoutIcon />, action: logoutHandler },
                ].map(({ label, icon, action }) => (
                  <MenuItem
                    key={label}
                    onClick={() => {
                      closeMore();
                      action();
                    }}
                  >
                    <ListItemIcon>{icon}</ListItemIcon>
                    <ListItemText>{label}</ListItemText>
                  </MenuItem>
                ))}
              </Menu>
            </Box>

            {/* Tablets / desktops: all actions */}
            <Box sx={{ display: { xs: "none", md: "flex" }, alignItems: "center" }}>
              <IconBtn title={"Home"} icon={<HomeIcon />} onClick={navigateToHome} />
              <IconBtn title={"Search"} icon={<SearchIcon />} onClick={openSearch} />
              <IconBtn title={"Entertainment"} icon={<GamesIcon />} onClick={navigateToEntertainment} />
              <IconBtn title={"New Group"} icon={<AddIcon />} onClick={openNewGroup} />
              <IconBtn title={"Manage Group"} icon={<GropIcon />} onClick={navigateToGroup} />
              <IconBtn
                title={"Notifications"}
                icon={<NotificationsIcon />}
                onClick={openNotification}
                value={notificationCount}
              />
              {installApp.available && (
                <IconBtn title={"Install app"} icon={<InstallIcon />} onClick={installHandler} />
              )}
              <IconBtn title={"Logout"} icon={<LogoutIcon />} onClick={logoutHandler} />
            </Box>
          </Toolbar>
        </AppBar>
      </Box>
      <InstallAppDialog open={installHelp} onClose={() => setInstallHelp(false)} ios={installApp.needsManual} />
      {isSearch && (
        <Suspense fallback={<Backdrop open />}>
          <SearchDialog />
        </Suspense>
      )}

      {isNotification && (
        <Suspense fallback={<Backdrop open />}>
          <NotifiationDialog />
        </Suspense>
      )}
      {isNewGroup && (
        <Suspense fallback={<Backdrop open />}>
          <NewGroupDialog />
        </Suspense>
      )}
    </>
  );
};
const IconBtn = ({ title, icon, onClick, value }) => {
  return (
    <Tooltip title={title}>
      <IconButton color="inherit" size="large" onClick={onClick} sx={{ p: { xs: 1, sm: 1.5 } }}>
        {value ? (
          <Badge badgeContent={value} color="error">
            {icon}{" "}
          </Badge>
        ) : (
          icon
        )}
      </IconButton>
    </Tooltip>
  );
};

export default Header;
