import React, { useMemo, useState } from "react";
import { Box, Button, Checkbox, Chip, CircularProgress, InputBase, Skeleton, Stack, Typography } from "@mui/material";
import {
  GroupAdd as GroupAddIcon,
  Groups as GroupsIcon,
  PeopleOutline as NoFriendsIcon,
  Search as SearchIcon,
} from "@mui/icons-material";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useErrors } from "../../hooks/hook";
import { useAvailableFriendsQuery, useNewGroupMutation } from "../../redux/api/api";
import { setIsNewGroup, setIsSearch } from "../../redux/reducers/misc";
import AalapDialog, { EmptyState } from "../shared/AalapDialog";
import ChatAvatar from "../shared/ChatAvatar";
import { nameColor } from "../../constants/chatTheme";

const ACCENT = "#ea7070";

const NewGroup = () => {
  const { isNewGroup } = useSelector((state) => state.misc);
  const dispatch = useDispatch();
  const { isError, isLoading, error, data } = useAvailableFriendsQuery();
  const [createGroup, { isLoading: creating }] = useNewGroupMutation();

  const [name, setName] = useState("");
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState([]);

  useErrors([{ isError, error }]);

  const friends = data?.friends || [];
  const shown = useMemo(
    () => friends.filter((f) => f.name.toLowerCase().includes(filter.trim().toLowerCase())),
    [friends, filter]
  );
  const toggle = (id) => setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const close = () => {
    dispatch(setIsNewGroup(false));
    setName("");
    setFilter("");
    setSelected([]);
  };

  const submit = async () => {
    if (!name.trim()) return toast.error("Give your group a name");
    if (selected.length < 1) return toast.error("Pick at least one friend");
    const id = toast.loading("Creating group…");
    try {
      await createGroup({ name: name.trim(), members: selected }).unwrap();
      toast.success(`"${name.trim()}" is ready`, { id });
      close();
    } catch (e) {
      toast.error(e?.data?.message || "Couldn't create the group", { id });
    }
  };

  return (
    <AalapDialog
      open={isNewGroup}
      onClose={close}
      icon={<GroupAddIcon />}
      title="New group"
      subtitle="Name it and choose who's in"
      header={
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <ChatAvatar group name={name} size={52} sx={{ border: "2px solid rgba(255,255,255,0.3)" }} />
          <Box sx={{ flex: 1, borderBottom: "2px solid", borderColor: name ? ACCENT : "rgba(255,255,255,0.3)", transition: "border-color .2s" }}>
            <InputBase
              autoFocus
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 50))}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="Group name"
              sx={{ color: "white", fontSize: 18, fontWeight: 600, "& input::placeholder": { color: "rgba(255,255,255,0.6)", opacity: 1 } }}
            />
          </Box>
          <Typography variant="caption" sx={{ opacity: 0.6, alignSelf: "flex-end", pb: 0.5 }}>
            {name.length}/50
          </Typography>
        </Stack>
      }
      footer={
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Typography variant="body2" sx={{ flex: 1, color: "rgba(44,44,84,0.65)" }}>
            {selected.length ? `${selected.length} selected` : "No one selected yet"}
          </Typography>
          <Button onClick={close} sx={{ textTransform: "none", fontWeight: 600, color: "#5a4a9c", borderRadius: "999px" }}>
            Cancel
          </Button>
          <Button
            onClick={submit}
            disabled={creating || !name.trim() || !selected.length}
            startIcon={creating ? <CircularProgress size={16} color="inherit" /> : <GroupsIcon />}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              borderRadius: "999px",
              px: 2.5,
              color: "white",
              background: `linear-gradient(135deg, ${ACCENT}, #c25a8a)`,
              boxShadow: "0 4px 12px rgba(234,112,112,0.3)",
              "&.Mui-disabled": { color: "white", opacity: 0.5 },
            }}
          >
            Create group
          </Button>
        </Stack>
      }
    >
      {/* Selected people */}
      {selected.length > 0 && (
        <Stack direction="row" spacing={1} sx={{ px: 2, pt: 1.5, overflowX: "auto", pb: 0.5 }}>
          {selected.map((id) => {
            const f = friends.find((x) => x._id === id);
            if (!f) return null;
            return (
              <Chip
                key={id}
                avatar={<ChatAvatar src={f.avatar} name={f.name} size={24} sx={{ bgcolor: nameColor(id), color: "white" }} />}
                label={f.name.split(" ")[0]}
                onDelete={() => toggle(id)}
                sx={{ bgcolor: "white", fontWeight: 600, boxShadow: "0 1px 3px rgba(30,30,63,0.08)" }}
              />
            );
          })}
        </Stack>
      )}

      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        sx={{ mx: 2, mt: 1.5, px: 1.5, height: 40, bgcolor: "white", borderRadius: "12px", border: "1px solid rgba(59,59,114,0.1)" }}
      >
        <SearchIcon sx={{ color: "rgba(44,44,84,0.45)" }} fontSize="small" />
        <InputBase fullWidth value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Search friends" sx={{ fontSize: 14.5 }} />
      </Stack>

      <Typography variant="overline" sx={{ display: "block", px: 2.5, pt: 1.5, color: "rgba(44,44,84,0.55)", letterSpacing: 1.2 }}>
        Friends
      </Typography>

      {isLoading ? (
        <Stack sx={{ px: 1.5 }}>
          {[0, 1, 2, 3].map((i) => (
            <Stack key={i} direction="row" alignItems="center" spacing={1.5} sx={{ p: 1 }}>
              <Skeleton variant="circular" width={44} height={44} />
              <Skeleton width={`${40 + i * 12}%`} />
            </Stack>
          ))}
        </Stack>
      ) : friends.length === 0 ? (
        <Box>
          <EmptyState icon={<NoFriendsIcon />} title="No friends yet" text="Add friends first, then you can make a group with them." />
          <Stack alignItems="center" sx={{ pb: 3 }}>
            <Button
              onClick={() => {
                close();
                dispatch(setIsSearch(true));
              }}
              sx={{ textTransform: "none", fontWeight: 700, borderRadius: "999px", color: ACCENT }}
            >
              Find people
            </Button>
          </Stack>
        </Box>
      ) : shown.length === 0 ? (
        <Typography sx={{ textAlign: "center", py: 4, color: "rgba(44,44,84,0.6)" }}>No friends match "{filter}"</Typography>
      ) : (
        <Stack sx={{ px: 1, pb: 1 }}>
          {shown.map((f) => {
            const on = selected.includes(f._id);
            return (
              <Stack
                key={f._id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                onClick={() => toggle(f._id)}
                sx={{
                  px: 1.25,
                  py: 0.75,
                  borderRadius: "14px",
                  cursor: "pointer",
                  bgcolor: on ? "rgba(234,112,112,0.08)" : "transparent",
                  "&:hover": { bgcolor: on ? "rgba(234,112,112,0.12)" : "white" },
                }}
              >
                <ChatAvatar src={f.avatar} name={f.name} size={44} sx={{ bgcolor: nameColor(f._id), color: "white" }} />
                <Typography sx={{ flex: 1, fontWeight: 600, color: "#1e1e3f" }} noWrap>
                  {f.name}
                </Typography>
                <Checkbox checked={on} tabIndex={-1} sx={{ color: "rgba(44,44,84,0.3)", "&.Mui-checked": { color: ACCENT } }} />
              </Stack>
            );
          })}
        </Stack>
      )}
    </AalapDialog>
  );
};

export default NewGroup;
