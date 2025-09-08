import React from "react";
// import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Typography,
  IconButton,
  Stack,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import ShareIcon from "@mui/icons-material/Share";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Header from "../components/layout/Header";

export default function Memegenerator() {
  const [memeUrl, setMemeUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [reaction, setReaction] = useState(null); // track reaction
  const [showAnim, setShowAnim] = useState(false);

  const fetchMeme = async () => {
    try {
      setLoading(true);
      setReaction(null); // reset reaction on new meme
      const response = await fetch("https://meme-api.com/gimme");
      if (!response.ok) throw new Error("Failed to fetch meme");
      const data = await response.json();
      setMemeUrl(data.url);
    } catch (error) {
      console.error(error);
      fetchMeme(); // retry
    } finally {
      setLoading(false);
    }
  };

  const handleReaction = (type) => {
    setReaction(type);
    setShowAnim(true);
    setTimeout(() => setShowAnim(false), 1200); // remove animation after 1.2s
  };

  const handleShare = () => {
    // later integrate with chat/friends
    if (navigator.share) {
      navigator.share({
        title: "Check out this meme 😂",
        url: memeUrl,
      });
    } else {
      alert("Sharing not supported in this browser. Copy & send manually!");
    }
  };

  useEffect(() => {
    fetchMeme();
  }, []);

  return (
    <>
    <Header />
    
    <Box
      
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      p={3}
    >
     <Typography
  variant="h3"
  gutterBottom
  sx={{
    fontWeight: 800,
    textAlign: "center",
    mb: 4,
    fontSize: { xs: "2rem", sm: "2.3rem", md: "2.8rem", lg: "3rem" },
    background: "linear-gradient(90deg, #ff8a00, #e52e71, #3fa7f0)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    textShadow: "0px 0px 12px rgba(229, 46, 113, 0.5)",
    letterSpacing: "1px",
  }}
>
  Unlimited Memes 
</Typography>


      <Card
        sx={{
          maxWidth: 600,
          width: "100%",
          borderRadius: "16px",
          boxShadow: 4,
          mb: 3,
          position: "relative",
        }}
      >
        {memeUrl && (
          <CardMedia
            component="img"
            image={memeUrl}
            alt="Random Meme"
            sx={{
              height: 400,
              objectFit: "contain",
              backgroundColor: "#f4f4f4",
              borderRadius: "16px 16px 0 0",
            }}
          />
        )}

        {/* Reaction animation */}
        <AnimatePresence>
          {showAnim && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.5 }}
              animate={{ opacity: 1, y: -80, scale: 1.5 }}
              exit={{ opacity: 0, y: -150, scale: 0 }}
              transition={{ duration: 1 }}
              style={{
                position: "absolute",
                bottom: "120px",
                left: "50%",
                transform: "translateX(-50%)",
                fontSize: "50px",
              }}
            >
              {reaction === "like" && "👍"}
              {reaction === "love" && "❤️"}
              {reaction === "haha" && "😂"}
            </motion.div>
          )}
        </AnimatePresence>

        <CardContent sx={{ textAlign: "center" }}>
          <Typography variant="body1" color="text.secondary">
            Laugh out loud with a fresh meme every time! 😂
          </Typography>
        </CardContent>
      </Card>

      {/* Reaction Buttons */}
      <Stack direction="row" spacing={2} mb={2}>
        <IconButton color="primary" onClick={() => handleReaction("like")}>
          <ThumbUpIcon />
        </IconButton>
        <IconButton color="error" onClick={() => handleReaction("love")}>
          <FavoriteIcon />
        </IconButton>
        <IconButton color="warning" onClick={() => handleReaction("haha")}>
          <EmojiEmotionsIcon />
        </IconButton>
        <IconButton color="success" onClick={handleShare}>
          <ShareIcon />
        </IconButton>
      </Stack>

      {/* Load New Meme */}
      <Button
        variant="contained"
        color="primary"
        startIcon={<RefreshIcon />}
        onClick={fetchMeme}
        disabled={loading}
      >
        {loading ? "Loading..." : "Load New Meme"}
      </Button>
    </Box>
    </>
  );
}

