import React from "react";
import { Grid, Card, CardContent, Typography, Box } from "@mui/material";
import { motion } from "framer-motion";
import Header from "../components/layout/Header";

// Example images (put these in src/assets folder)
import memesImg from "../assets/memee.jpg";
import gameImg from "../assets/tic tac toe.jpg";
import cricketImg from "../assets/Music.jpg";
import FileImg from "../assets/File.jpg";
import WeatherImg from "../assets/Weather.jpg"
import fourInARowImg from "../assets/four-in-a-row.svg";

const entertainmentOptions = [
  {
    title: "Funny Memes",
    description: "Browse and laugh at the latest trending memes.",
    image: memesImg,
    path: "/memes",
  },
  {
    title: "Tic-Tac-Toe",
    description: "Play the classic two-player game and test your strategy.",
    image: gameImg,
    path: "/games/tic-tac-toe",
  },
  {
    title: "Four in a Row",
    description: "Drop discs and line up four before your friend does. Play online in real time.",
    image: fourInARowImg,
    path: "/games/four-in-a-row",
  },
  {
    title: "Code to Music",
    description: "Turn your code into melodies and experience programming in sound.",
    image: cricketImg,
    path: "https://code2-music.vercel.app/",
  },
  {
    title: "Secure Docs",
    description: "Lock and unlock sensitive files with ease and safety.",
    image: FileImg,
    path: "https://filehider.netlify.app/",
  },
  {
    title: "Weather Check",
    description: "Get real-time weather updates for your location or any city.",
    image:WeatherImg,
    path: "https://stellular-rabanadas-b84668.netlify.app/",
  },
];

export default function Entertainment() {
  return (
    <>
      <Header />
      <Box sx={{ padding: "30px" }}>
        <Typography
          variant="h4"
          gutterBottom
          sx={{ fontWeight: "bold", mb: 4, textAlign: "center" }}
        >
          Entertainment
        </Typography>
        <Grid container spacing={4}>
          {entertainmentOptions.map((item, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <motion.div
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card
                  sx={{
                    height: "100%",
                    textAlign: "center",
                    p: 3.5,
                    borderRadius: "30px",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
                    cursor: "pointer",
                    background: "rgba(255, 255, 255, 0.8)",
                    backdropFilter: "blur(12px)",
                    transition: "all 0.3s ease-in-out",
                    "&:hover": {
                      boxShadow: "0 12px 30px rgba(0,0,0,0.3)",
                    },
                  }}
                  onClick={() => (window.location.href = item.path)}
                >
                  <Box
                    component="img"
                    src={item.image}
                    alt={item.title}
                    sx={{
                      width: "140px",
                      height: "140px",
                      objectFit: "contain",
                      mx: "auto",
                      mb: 2,
                      borderRadius: "50%",
                      boxShadow: "0 6px 16px rgba(0,0,0,0.2)",
                      transition: "transform 0.3s",
                      "&:hover": { transform: "rotate(5deg) scale(1.1)" },
                    }}
                  />
                  <CardContent>
                <Typography
  variant="h6"
  sx={{
    fontWeight: "bold",
    mb: 1,
    background: "linear-gradient(90deg, #ff8a00, #e52e71)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    fontSize: "1.3rem",
    letterSpacing: "1px",
    textTransform: "uppercase",
  }}
>
  {item.title}
</Typography>

<Typography
  variant="body2"
  sx={{
    px: 1,
    fontSize: "0.95rem",
    fontWeight: 500,
    background: "linear-gradient(90deg, #00c6ff, #0072ff)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    textShadow: "0px 0px 6px rgba(0, 114, 255, 0.5)",
  }}
>
  {item.description}
</Typography>

                  </CardContent>
                </Card>
              </motion.div>
            </Grid>
          ))}
        </Grid>
      </Box>
    </>
  );
}
