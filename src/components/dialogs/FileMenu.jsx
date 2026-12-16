import React, { useRef } from "react";
import { Box, ButtonBase, Popover, Stack, Typography } from "@mui/material";
import {
  Image as ImageIcon,
  PhotoCamera as CameraIcon,
  Videocam as VideoIcon,
  Headphones as AudioIcon,
  Description as DocIcon,
} from "@mui/icons-material";
import { keyframes } from "@emotion/react";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { setIsFileMenu, setUploadingLoader } from "../../redux/reducers/misc";
import { useSendAttachmentsMutation } from "../../redux/api/api";

const MAX_FILES = 10;
const MAX_SIZE_MB = 5; // matches the server upload limit

const popIn = keyframes`
  from { opacity: 0; transform: translateY(10px) scale(0.85); }
  to { opacity: 1; transform: translateY(0) scale(1); }
`;

const OPTIONS = [
  {
    key: "photos",
    label: "Photos",
    icon: <ImageIcon />,
    gradient: "linear-gradient(135deg, #a855f7, #6366f1)",
    accept: "image/*",
    noun: "Photos",
  },
  {
    key: "camera",
    label: "Camera",
    icon: <CameraIcon />,
    gradient: "linear-gradient(135deg, #f43f5e, #fb7185)",
    accept: "image/*",
    capture: "environment", // opens the camera on phones
    single: true,
    noun: "Photo",
  },
  {
    key: "video",
    label: "Video",
    icon: <VideoIcon />,
    gradient: "linear-gradient(135deg, #f97316, #facc15)",
    accept: "video/mp4,video/webm,video/ogg,video/quicktime",
    noun: "Videos",
  },
  {
    key: "audio",
    label: "Audio",
    icon: <AudioIcon />,
    gradient: "linear-gradient(135deg, #10b981, #34d399)",
    accept: "audio/*",
    noun: "Audio",
  },
  {
    key: "document",
    label: "Document",
    icon: <DocIcon />,
    gradient: "linear-gradient(135deg, #3b82f6, #22d3ee)",
    accept: "*",
    noun: "Files",
  },
];

const FileMenu = ({ anchorE1, chatId, replyTo, onSent }) => {
  const { isFileMenu } = useSelector((state) => state.misc);
  const dispatch = useDispatch();
  const inputs = useRef({});
  const [sendAttachments] = useSendAttachmentsMutation();

  const closeFileMenu = () => dispatch(setIsFileMenu(false));

  const fileChangeHandler = async (e, option) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ""; // allow picking the same file again later
    if (files.length === 0) return;

    if (files.length > MAX_FILES)
      return toast.error(`You can send up to ${MAX_FILES} files at a time`);

    const tooBig = files.find((f) => f.size > MAX_SIZE_MB * 1024 * 1024);
    if (tooBig) return toast.error(`"${tooBig.name}" is larger than ${MAX_SIZE_MB} MB`);

    closeFileMenu();
    dispatch(setUploadingLoader(true));
    const count = files.length;
    const toastId = toast.loading(`Sending ${count} ${count > 1 ? "files" : option.noun.toLowerCase()}…`);

    try {
      const form = new FormData();
      form.append("chatId", chatId);
      if (replyTo) form.append("replyTo", replyTo);
      files.forEach((file) => form.append("files", file));

      const res = await sendAttachments(form);
      if (res.data) {
        toast.success("Sent", { id: toastId });
        onSent?.();
      }
      else toast.error(res.error?.data?.message || "Failed to send", { id: toastId });
    } catch (error) {
      toast.error(error.message || "Something went wrong", { id: toastId });
    } finally {
      dispatch(setUploadingLoader(false));
    }
  };

  return (
    <Popover
      open={isFileMenu}
      anchorEl={anchorE1}
      onClose={closeFileMenu}
      anchorOrigin={{ vertical: "top", horizontal: "left" }}
      transformOrigin={{ vertical: "bottom", horizontal: "left" }}
      PaperProps={{
        sx: {
          mt: -1.5,
          p: 2,
          borderRadius: "20px",
          color: "white",
          background: "linear-gradient(160deg, #1e1e3f 0%, #2c2c54 100%)",
          boxShadow: "0 18px 50px rgba(0,0,0,0.35)",
          width: { xs: "calc(100vw - 32px)", sm: 340 },
          maxWidth: 360,
        },
      }}
    >
      <Typography variant="caption" sx={{ opacity: 0.6, display: "block", mb: 1.5, px: 0.5 }}>
        Share · up to {MAX_FILES} files, {MAX_SIZE_MB} MB each
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          rowGap: 2,
          columnGap: 1,
        }}
      >
        {OPTIONS.map((option, index) => (
          <ButtonBase
            key={option.key}
            onClick={() => inputs.current[option.key]?.click()}
            sx={{
              borderRadius: "14px",
              py: 1,
              flexDirection: "column",
              animation: `${popIn} 0.25s ease-out ${index * 0.04}s both`,
              "&:hover .fm-icon": { transform: "translateY(-3px)", boxShadow: "0 10px 22px rgba(0,0,0,0.35)" },
            }}
          >
            <Stack alignItems="center" spacing={0.75}>
              <Box
                className="fm-icon"
                sx={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: option.gradient,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 6px 16px rgba(0,0,0,0.25)",
                  transition: "transform 0.15s, box-shadow 0.15s",
                  "& svg": { fontSize: 28 },
                }}
              >
                {option.icon}
              </Box>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {option.label}
              </Typography>
            </Stack>
            <input
              type="file"
              hidden
              multiple={!option.single}
              accept={option.accept}
              {...(option.capture ? { capture: option.capture } : {})}
              ref={(el) => (inputs.current[option.key] = el)}
              onChange={(e) => fileChangeHandler(e, option)}
            />
          </ButtonBase>
        ))}
      </Box>
    </Popover>
  );
};

export default FileMenu;
