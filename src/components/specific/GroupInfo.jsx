import React, { useRef, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputBase,
  ListItemIcon,
  Menu,
  MenuItem,
  Skeleton,
  Stack,
  Typography,
} from "@mui/material";
import {
  AdminPanelSettings as AdminIcon,
  CameraAlt as CameraIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  DeleteOutline as DeleteIcon,
  Edit as EditIcon,
  ExitToApp as ExitIcon,
  MoreVert as MoreIcon,
  PersonAdd as PersonAddIcon,
  PersonRemove as PersonRemoveIcon,
  RemoveModerator as DismissIcon,
  NoPhotography as NoPhotoIcon,
  PhotoLibrary as PhotoIcon,
} from "@mui/icons-material";
import moment from "moment";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import ChatAvatar from "../shared/ChatAvatar";
import {
  useAddGroupMembersMutation,
  useAvailableFriendsQuery,
  useDeleteChatMutation,
  useLeaveGroupMutation,
  useRemoveGroupAvatarMutation,
  useRemoveGroupMemberMutation,
  useSetGroupAdminMutation,
  useSetGroupAvatarMutation,
  useUpdateGroupMutation,
} from "../../redux/api/api";

const ACCENT = "#ea7070";
const SOFT = "rgba(255,255,255,0.06)";

const errorText = (e, fallback) => e?.data?.message || e?.message || fallback;

// Run a mutation with toasts
const useAction = () => async (promise, { loading, success, fail }) => {
  const id = toast.loading(loading);
  try {
    const res = await promise.unwrap();
    toast.success(res?.message || success, { id });
    return true;
  } catch (e) {
    toast.error(errorText(e, fail), { id });
    return false;
  }
};

const Section = ({ title, action, children }) => (
  <Box sx={{ bgcolor: SOFT, borderRadius: "16px", p: 2 }}>
    {(title || action) && (
      <Stack direction="row" alignItems="center" sx={{ mb: 1 }}>
        <Typography variant="overline" sx={{ flex: 1, opacity: 0.6, letterSpacing: 1.2 }}>
          {title}
        </Typography>
        {action}
      </Stack>
    )}
    {children}
  </Box>
);

// Inline text editor used for the name and description
const InlineEdit = ({ value, onSave, onCancel, max, multiline, placeholder }) => {
  const [text, setText] = useState(value || "");
  const [saving, setSaving] = useState(false);
  const save = async () => {
    setSaving(true);
    const ok = await onSave(text.trim());
    setSaving(false);
    if (ok) onCancel();
  };
  return (
    <Stack direction="row" alignItems={multiline ? "flex-end" : "center"} spacing={1} sx={{ width: "100%" }}>
      <Box
        sx={{
          flex: 1,
          borderBottom: `2px solid ${ACCENT}`,
          pb: 0.5,
        }}
      >
        <InputBase
          autoFocus
          fullWidth
          multiline={multiline}
          maxRows={5}
          value={text}
          placeholder={placeholder}
          onChange={(e) => setText(e.target.value.slice(0, max))}
          onKeyDown={(e) => {
            if (e.key === "Escape") onCancel();
            if (e.key === "Enter" && !multiline) save();
          }}
          sx={{ color: "white", fontSize: multiline ? 15 : 20, fontWeight: multiline ? 400 : 700 }}
        />
        <Typography variant="caption" sx={{ opacity: 0.5 }}>
          {text.length}/{max}
        </Typography>
      </Box>
      <IconButton onClick={onCancel} sx={{ color: "rgba(255,255,255,0.7)" }} aria-label="Cancel">
        <CloseIcon />
      </IconButton>
      <IconButton
        onClick={save}
        disabled={saving || (!multiline && !text.trim())}
        sx={{ color: "white", bgcolor: ACCENT, "&:hover": { bgcolor: "#d85f5f" } }}
        aria-label="Save"
      >
        {saving ? <CircularProgress size={20} color="inherit" /> : <CheckIcon />}
      </IconButton>
    </Stack>
  );
};

const ConfirmDialog = ({ confirm, onClose }) => {
  const [busy, setBusy] = useState(false);
  if (!confirm) return null;
  return (
    <Dialog open onClose={busy ? undefined : onClose} PaperProps={{ sx: { borderRadius: "18px", maxWidth: 360 } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{confirm.title}</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">{confirm.text}</Typography>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={busy} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await confirm.onConfirm();
            setBusy(false);
            onClose();
          }}
          sx={{ bgcolor: ACCENT, "&:hover": { bgcolor: "#d85f5f" } }}
        >
          {confirm.action}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const AddMembersDialog = ({ open, onClose, chatId }) => {
  const { data, isLoading } = useAvailableFriendsQuery(chatId, { skip: !open, refetchOnMountOrArgChange: true });
  const [addMembers, { isLoading: adding }] = useAddGroupMembersMutation();
  const [selected, setSelected] = useState([]);
  const run = useAction();
  const friends = data?.friends || [];

  const toggle = (id) => setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const close = () => {
    setSelected([]);
    onClose();
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs" PaperProps={{ sx: { borderRadius: "18px" } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>Add members</DialogTitle>
      <DialogContent dividers sx={{ p: 0, maxHeight: 420 }}>
        {isLoading ? (
          <Stack spacing={1.5} sx={{ p: 2 }}>
            {[0, 1, 2].map((i) => (
              <Stack key={i} direction="row" spacing={1.5} alignItems="center">
                <Skeleton variant="circular" width={42} height={42} />
                <Skeleton width="60%" />
              </Stack>
            ))}
          </Stack>
        ) : friends.length === 0 ? (
          <Typography sx={{ p: 3, textAlign: "center" }} color="text.secondary">
            All your friends are already in this group.
          </Typography>
        ) : (
          friends.map((f) => (
            <Stack
              key={f._id}
              direction="row"
              alignItems="center"
              spacing={1.5}
              onClick={() => toggle(f._id)}
              sx={{ px: 2, py: 1, cursor: "pointer", "&:hover": { bgcolor: "action.hover" } }}
            >
              <ChatAvatar src={f.avatar} name={f.name} size={42} />
              <Typography sx={{ flex: 1 }} fontWeight={500}>
                {f.name}
              </Typography>
              <Checkbox checked={selected.includes(f._id)} sx={{ "&.Mui-checked": { color: ACCENT } }} />
            </Stack>
          ))
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={close} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          disabled={!selected.length || adding}
          onClick={async () => {
            const ok = await run(addMembers({ chatId, members: selected }), {
              loading: "Adding members…",
              success: "Members added",
              fail: "Couldn't add members",
            });
            if (ok) close();
          }}
          sx={{ bgcolor: ACCENT, "&:hover": { bgcolor: "#d85f5f" } }}
        >
          Add{selected.length ? ` ${selected.length}` : ""}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Group info: picture, name, description, members with roles, and settings.
const GroupInfo = ({ info, chatId, onClose, children }) => {
  const me = useSelector((s) => s.auth.user);
  const myId = String(me?._id);
  const navigate = useNavigate();
  const run = useAction();

  const [updateGroup] = useUpdateGroupMutation();
  const [setAvatar, { isLoading: uploading }] = useSetGroupAvatarMutation();
  const [removeAvatar] = useRemoveGroupAvatarMutation();
  const [setAdmin] = useSetGroupAdminMutation();
  const [removeMember] = useRemoveGroupMemberMutation();
  const [leaveGroup] = useLeaveGroupMutation();
  const [deleteChat] = useDeleteChatMutation();

  const [editing, setEditing] = useState(null); // "name" | "description"
  const [photoMenu, setPhotoMenu] = useState(null);
  const [memberMenu, setMemberMenu] = useState(null); // { anchor, member }
  const [confirm, setConfirm] = useState(null);
  const [adding, setAdding] = useState(false);
  const fileRef = useRef(null);

  const admins = new Set((info.admins || [String(info.creator)]).map(String));
  const ownerId = String(info.creator);
  const iAmAdmin = !!info.isAdmin;
  const iAmOwner = !!info.isOwner;
  const creator = info.members.find((m) => String(m._id) === ownerId);

  // Owner first, then admins, then everyone else by name; "You" at the top of your group
  const members = [...info.members].sort((a, b) => {
    const rank = (m) => (String(m._id) === myId ? 0 : String(m._id) === ownerId ? 1 : admins.has(String(m._id)) ? 2 : 3);
    return rank(a) - rank(b) || a.name.localeCompare(b.name);
  });

  const saveField = (field) => (value) =>
    run(updateGroup({ chatId, [field]: value }), {
      loading: "Saving…",
      success: field === "name" ? "Group name updated" : "Description updated",
      fail: "Couldn't save",
    });

  const onPickPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error("Please choose an image under 5 MB");
    await run(setAvatar({ chatId, file }), {
      loading: "Uploading picture…",
      success: "Group picture updated",
      fail: "Couldn't update the picture",
    });
  };

  const leave = () =>
    setConfirm({
      title: "Exit group?",
      text: `You'll stop getting messages from "${info.name}".`,
      action: "Exit",
      onConfirm: async () => {
        const ok = await run(leaveGroup(chatId), { loading: "Leaving…", success: "You left the group", fail: "Couldn't leave" });
        if (ok) {
          onClose();
          navigate("/");
        }
      },
    });

  const removeGroup = () =>
    setConfirm({
      title: "Delete group?",
      text: "The group and all its messages and files will be deleted for everyone. This can't be undone.",
      action: "Delete",
      onConfirm: async () => {
        const ok = await run(deleteChat(chatId), { loading: "Deleting…", success: "Group deleted", fail: "Couldn't delete" });
        if (ok) {
          onClose();
          navigate("/");
        }
      },
    });

  const menuMember = memberMenu?.member;
  const menuMemberIsAdmin = menuMember && admins.has(String(menuMember._id));

  return (
    <Stack spacing={2}>
      {/* Picture + name */}
      <Stack alignItems="center" spacing={1} sx={{ pt: 1 }}>
        <Box sx={{ position: "relative" }}>
          <ChatAvatar
            src={info.avatar}
            name={info.name}
            group
            size={140}
            sx={{ border: "3px solid rgba(255,255,255,0.3)", boxShadow: "0 12px 40px rgba(0,0,0,0.4)" }}
          />
          {uploading && (
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                borderRadius: "50%",
                bgcolor: "rgba(0,0,0,0.5)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CircularProgress sx={{ color: "white" }} />
            </Box>
          )}
          {iAmAdmin && (
            <IconButton
              aria-label="Change group picture"
              onClick={(e) => (info.avatar ? setPhotoMenu(e.currentTarget) : fileRef.current?.click())}
              sx={{
                position: "absolute",
                right: 4,
                bottom: 4,
                bgcolor: ACCENT,
                color: "white",
                border: "3px solid #2c2c54",
                "&:hover": { bgcolor: "#d85f5f" },
              }}
            >
              <CameraIcon fontSize="small" />
            </IconButton>
          )}
          <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden onChange={onPickPhoto} />
        </Box>

        {editing === "name" ? (
          <InlineEdit value={info.name} max={50} onSave={saveField("name")} onCancel={() => setEditing(null)} />
        ) : (
          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ maxWidth: "100%" }}>
            <Typography variant="h5" fontWeight={700} textAlign="center" sx={{ wordBreak: "break-word" }}>
              {info.name}
            </Typography>
            {iAmAdmin && (
              <IconButton size="small" onClick={() => setEditing("name")} sx={{ color: "rgba(255,255,255,0.7)" }} aria-label="Edit group name">
                <EditIcon fontSize="small" />
              </IconButton>
            )}
          </Stack>
        )}
        <Typography sx={{ opacity: 0.7 }}>Group · {info.members.length} members</Typography>
      </Stack>

      {/* Description */}
      <Section
        title="Description"
        action={
          iAmAdmin && editing !== "description" ? (
            <IconButton size="small" onClick={() => setEditing("description")} sx={{ color: "rgba(255,255,255,0.7)" }} aria-label="Edit description">
              <EditIcon fontSize="small" />
            </IconButton>
          ) : null
        }
      >
        {editing === "description" ? (
          <InlineEdit
            value={info.description}
            max={300}
            multiline
            placeholder="What's this group about?"
            onSave={saveField("description")}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <Typography sx={{ opacity: info.description ? 0.9 : 0.55, whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
            {info.description || (iAmAdmin ? "Add a group description" : "No description")}
          </Typography>
        )}
        <Typography variant="caption" sx={{ display: "block", mt: 1.5, opacity: 0.55 }}>
          Created by {creator ? (String(creator._id) === myId ? "you" : creator.name) : "a member"} on{" "}
          {moment(info.createdAt).format("D MMMM YYYY")}
        </Typography>
      </Section>

      {/* Members */}
      <Section title={`${info.members.length} members`}>
        {iAmAdmin && (
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.5}
            onClick={() => setAdding(true)}
            sx={{ py: 1, px: 0.5, mb: 0.5, borderRadius: "12px", cursor: "pointer", "&:hover": { bgcolor: SOFT } }}
          >
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                bgcolor: ACCENT,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PersonAddIcon />
            </Box>
            <Typography fontWeight={600}>Add members</Typography>
          </Stack>
        )}

        <Stack spacing={0.25}>
          {members.map((m) => {
            const id = String(m._id);
            const isMe = id === myId;
            const isOwnerRow = id === ownerId;
            const isAdminRow = admins.has(id);
            const canManage = iAmAdmin && !isMe && !isOwnerRow;
            return (
              <Stack
                key={id}
                direction="row"
                alignItems="center"
                spacing={1.5}
                sx={{ py: 0.75, px: 0.5, borderRadius: "12px", "&:hover": { bgcolor: canManage ? SOFT : "transparent" } }}
              >
                <ChatAvatar src={m.avatar} name={m.name} size={42} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography noWrap fontWeight={600}>
                    {isMe ? "You" : m.name}
                  </Typography>
                  <Typography noWrap variant="caption" sx={{ opacity: 0.6, display: "block" }}>
                    {m.bio || `@${m.username}`}
                  </Typography>
                </Box>
                {(isOwnerRow || isAdminRow) && (
                  <Chip
                    label={isOwnerRow ? "Owner" : "Admin"}
                    size="small"
                    sx={{
                      bgcolor: isOwnerRow ? "rgba(234,112,112,0.2)" : "rgba(255,255,255,0.12)",
                      color: isOwnerRow ? "#ffb4b4" : "white",
                      fontWeight: 700,
                      height: 22,
                    }}
                  />
                )}
                {canManage && (
                  <IconButton
                    size="small"
                    onClick={(e) => setMemberMenu({ anchor: e.currentTarget, member: m })}
                    sx={{ color: "rgba(255,255,255,0.7)" }}
                    aria-label={`Options for ${m.name}`}
                  >
                    <MoreIcon fontSize="small" />
                  </IconButton>
                )}
              </Stack>
            );
          })}
        </Stack>
      </Section>

      {/* Shared media / links / docs */}
      {children}

      {/* Danger zone */}
      <Box sx={{ bgcolor: SOFT, borderRadius: "16px", overflow: "hidden" }}>
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          onClick={leave}
          sx={{ p: 2, cursor: "pointer", color: "#ff8a8a", "&:hover": { bgcolor: SOFT } }}
        >
          <ExitIcon />
          <Typography fontWeight={600}>Exit group</Typography>
        </Stack>
        {iAmOwner && (
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            onClick={removeGroup}
            sx={{ p: 2, cursor: "pointer", color: "#ff8a8a", borderTop: "1px solid rgba(255,255,255,0.08)", "&:hover": { bgcolor: SOFT } }}
          >
            <DeleteIcon />
            <Typography fontWeight={600}>Delete group</Typography>
          </Stack>
        )}
      </Box>

      {/* Menus and dialogs */}
      <Menu anchorEl={photoMenu} open={!!photoMenu} onClose={() => setPhotoMenu(null)}>
        <MenuItem
          onClick={() => {
            setPhotoMenu(null);
            fileRef.current?.click();
          }}
        >
          <ListItemIcon>
            <PhotoIcon fontSize="small" />
          </ListItemIcon>
          Change picture
        </MenuItem>
        <MenuItem
          onClick={() => {
            setPhotoMenu(null);
            run(removeAvatar(chatId), { loading: "Removing…", success: "Group picture removed", fail: "Couldn't remove" });
          }}
        >
          <ListItemIcon>
            <NoPhotoIcon fontSize="small" />
          </ListItemIcon>
          Remove picture
        </MenuItem>
      </Menu>

      <Menu anchorEl={memberMenu?.anchor} open={!!memberMenu} onClose={() => setMemberMenu(null)}>
        {menuMember && !menuMemberIsAdmin && (
          <MenuItem
            onClick={() => {
              setMemberMenu(null);
              run(setAdmin({ chatId, userId: menuMember._id, admin: true }), {
                loading: "Updating…",
                success: `${menuMember.name} is now an admin`,
                fail: "Couldn't update",
              });
            }}
          >
            <ListItemIcon>
              <AdminIcon fontSize="small" />
            </ListItemIcon>
            Make group admin
          </MenuItem>
        )}
        {menuMember && menuMemberIsAdmin && iAmOwner && (
          <MenuItem
            onClick={() => {
              setMemberMenu(null);
              run(setAdmin({ chatId, userId: menuMember._id, admin: false }), {
                loading: "Updating…",
                success: `${menuMember.name} is no longer an admin`,
                fail: "Couldn't update",
              });
            }}
          >
            <ListItemIcon>
              <DismissIcon fontSize="small" />
            </ListItemIcon>
            Dismiss as admin
          </MenuItem>
        )}
        {menuMember && (!menuMemberIsAdmin || iAmOwner) && (
          <MenuItem
            sx={{ color: "error.main" }}
            onClick={() => {
              const m = menuMember;
              setMemberMenu(null);
              setConfirm({
                title: `Remove ${m.name}?`,
                text: `${m.name} will be removed from "${info.name}".`,
                action: "Remove",
                onConfirm: () =>
                  run(removeMember({ chatId, userId: m._id }), {
                    loading: "Removing…",
                    success: `${m.name} was removed`,
                    fail: "Couldn't remove",
                  }),
              });
            }}
          >
            <ListItemIcon sx={{ color: "inherit" }}>
              <PersonRemoveIcon fontSize="small" />
            </ListItemIcon>
            Remove from group
          </MenuItem>
        )}
      </Menu>

      <AddMembersDialog open={adding} onClose={() => setAdding(false)} chatId={chatId} />
      <ConfirmDialog confirm={confirm} onClose={() => setConfirm(null)} />
    </Stack>
  );
};

export default GroupInfo;
