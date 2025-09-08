
// import React from "react";
// import AppLayout from "../components/layout/AppLayout";
// import { Box, Typography, Container, Button } from "@mui/material";
// import ChatIcon from "@mui/icons-material/Chat";
// import { keyframes } from "@emotion/react";

// // Animations
// const bounce = keyframes`
//   0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
//   40% { transform: translateY(-20px); }
//   60% { transform: translateY(-10px); }
// `;

// const fadeInDown = keyframes`
//   0% { opacity: 0; transform: translateY(-30px); }
//   100% { opacity: 1; transform: translateY(0); }
// `;

// const fadeInUp = keyframes`
//   0% { opacity: 0; transform: translateY(30px); }
//   100% { opacity: 1; transform: translateY(0); }
// `;

// const pulse = keyframes`
//   0% { transform: scale(1); opacity: 0.6; }
//   50% { transform: scale(1.05); opacity: 1; }
//   100% { transform: scale(1); opacity: 0.6; }
// `;

// const gradientShift = keyframes`
//   0% { background-position: 0% 50%; }
//   50% { background-position: 100% 50%; }
//   100% { background-position: 0% 50%; }
// `;

// const typing = keyframes`
//   from { width: 0; }
//   to { width: 100%; }
// `;

// const blink = keyframes`
//   50% { border-color: transparent; }
// `;

// const Home = () => {
//   return (
//     <Box
//       sx={{
//         backgroundImage: "url('/assets/chat-bg.jpg')",
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         height: "100vh",
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         position: "relative",
//         overflow: "hidden",
//         textAlign: "center",
//       }}
//     >
//       {/* Animated Gradient Overlay */}
//       <Box
//         sx={{
//           position: "absolute",
//           top: 0,
//           left: 0,
//           width: "100%",
//           height: "100%",
//           background:
//             "linear-gradient(-45deg, rgba(0,0,0,0.7), rgba(30,30,30,0.8), rgba(20,20,20,0.9))",
//           backgroundSize: "400% 400%",
//           animation: `${gradientShift} 10s ease infinite`,
//           zIndex: 1,
//         }}
//       />

//       {/* Floating blurred circles */}
//       <Box
//         sx={{
//           position: "absolute",
//           width: "250px",
//           height: "250px",
//           borderRadius: "50%",
//           background: "rgba(255,126,95,0.15)",
//           top: "15%",
//           left: "10%",
//           animation: `${pulse} 6s infinite ease-in-out`,
//           filter: "blur(60px)",
//           zIndex: 0,
//         }}
//       />
//       <Box
//         sx={{
//           position: "absolute",
//           width: "300px",
//           height: "300px",
//           borderRadius: "50%",
//           background: "rgba(254,180,123,0.2)",
//           bottom: "15%",
//           right: "10%",
//           animation: `${pulse} 8s infinite ease-in-out`,
//           filter: "blur(70px)",
//           zIndex: 0,
//         }}
//       />

//       {/* Floating chat bubbles */}
//       {[...Array(5)].map((_, i) => (
//         <Box
//           key={i}
//           sx={{
//             position: "absolute",
//             width: `${30 + i * 10}px`,
//             height: `${30 + i * 10}px`,
//             borderRadius: "50%",
//             background: "rgba(255,255,255,0.08)",
//             top: `${10 + i * 15}%`,
//             left: `${15 + i * 12}%`,
//             animation: `${pulse} ${5 + i * 2}s infinite alternate`,
//             filter: "blur(2px)",
//             zIndex: 0,
//           }}
//         />
//       ))}

//       {/* Main Content */}
//       <Container
//         maxWidth="sm"
//         sx={{
//           zIndex: 2,
//           textAlign: "center",
//           color: "#fff",
//         }}
//       >
//         {/* Icon with bounce */}
//         <ChatIcon
//           sx={{
//             fontSize: "5rem",
//             mb: 2,
//             color: "#fff",
//             animation: `${bounce} 2s infinite`,
//           }}
//         />

//         {/* Title with gradient */}
//         <Typography
//           variant="h3"
//           component="h1"
//           sx={{
//             background:
//               "linear-gradient(90deg, #ff7e5f, #feb47b, #ffcc70, #ff7e5f)",
//             WebkitBackgroundClip: "text",
//             WebkitTextFillColor: "transparent",
//             fontWeight: "bold",
//             mb: 3,
//             animation: `${fadeInDown} 1s ease-out`,
//             letterSpacing: "1px",
//             backgroundSize: "200% auto",
//             animationDuration: "5s",
//             animationIterationCount: "infinite",
//           }}
//         >
//           Welcome to Aalap
//         </Typography>

//         {/* Typing effect for subtitle */}
//         <Typography
//           variant="h6"
//           sx={{
//             color: "#f0f0f0",
//             mb: 5,
//             opacity: 0.9,
//             display: "inline-block",
//             overflow: "hidden",
//             borderRight: "3px solid #fff",
//             whiteSpace: "nowrap",
//             animation: `${typing} 3.5s steps(40, end), ${blink} 0.75s step-end infinite`,
//             maxWidth: "100%",
//           }}
//         >
//           Select a friend to start chatting 
//           and Explore Other Entertraing Features 
//         </Typography>
        
//       </Container>
//     </Box>
//   );
// };

// export default AppLayout()(Home);



import React from "react";
import AppLayout from "../components/layout/AppLayout";
import { Box, Typography, Container, Button } from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import { keyframes } from "@emotion/react";

// Animations
const bounce = keyframes`
  0%, 20%, 50%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-18px); }
  60% { transform: translateY(-9px); }
`;

const fadeInDown = keyframes`
  0% { opacity: 0; transform: translateY(-30px); }
  100% { opacity: 1; transform: translateY(0); }
`;

const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.7; }
  50% { transform: scale(1.1); opacity: 1; }
`;

const gradientShift = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const typing = keyframes`
  from { width: 0; }
  to { width: 100%; }
`;

const blink = keyframes`
  50% { border-color: transparent; }
`;

const Home = () => {
  return (
    <Box
      sx={{
        backgroundImage: "url('/assets/chat-bg.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        height: "90vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        position: "relative",
        overflow: "hidden",
        textAlign: "center",
      }}
    >
      {/* Animated Gradient Overlay */}
      <Box
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(-45deg, rgba(0,0,0,0.7), rgba(30,30,30,0.8), rgba(20,20,20,0.9))",
          backgroundSize: "400% 400%",
          animation: `${gradientShift} 12s ease infinite`,
          zIndex: 1,
        }}
      />

      {/* Floating blurred circles */}
      <Box
        sx={{
          position: "absolute",
          width: "250px",
          height: "250px",
          borderRadius: "50%",
          background: "rgba(255,126,95,0.2)",
          top: "12%",
          left: "8%",
          animation: `${pulse} 7s infinite ease-in-out`,
          filter: "blur(60px)",
          zIndex: 0,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "rgba(254,180,123,0.25)",
          bottom: "12%",
          right: "10%",
          animation: `${pulse} 9s infinite ease-in-out`,
          filter: "blur(70px)",
          zIndex: 0,
        }}
      />

      {/* Floating chat bubbles */}
      {[...Array(5)].map((_, i) => (
        <Box
          key={i}
          sx={{
            position: "absolute",
            width: `${25 + i * 12}px`,
            height: `${25 + i * 12}px`,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.08)",
            top: `${10 + i * 14}%`,
            left: `${15 + i * 12}%`,
            animation: `${pulse} ${5 + i * 2}s infinite alternate`,
            animationDelay: `${i * 0.8}s`,
            filter: "blur(2px)",
            zIndex: 0,
          }}
        />
      ))}

      {/* Main Content */}
      <Container
        maxWidth="sm"
        sx={{
          zIndex: 2,
          textAlign: "center",
          color: "#fff",
        }}
      >
        {/* Icon with bounce */}
        <ChatIcon
          sx={{
            fontSize: "5rem",
            mb: 2,
            color: "#fff",
            animation: `${bounce} 2s infinite`,
          }}
        />

        {/* Title with animated gradient */}
        <Typography
          variant="h3"
          component="h1"
          sx={{
            background: "linear-gradient(90deg, #ff7e5f, #feb47b, #ffcc70, #ff7e5f)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: "bold",
            mb: 3,
            letterSpacing: "1px",
            backgroundSize: "200% auto",
            animation: `${gradientShift} 6s linear infinite, ${fadeInDown} 1.2s ease-out`,
          }}
        >
          Welcome to Aalap
        </Typography>

        {/* Typing effect */}
        <Typography
          variant="h6"
          sx={{
            color: "#f0f0f0",
            mb: 5,
            opacity: 0.9,
            display: "inline-block",
            overflow: "hidden",
            borderRight: "3px solid #fff",
            whiteSpace: "nowrap",
            animation: `${typing} 4s steps(40, end), ${blink} 0.8s step-end infinite`,
            maxWidth: "100%",
          }}
        >
          Select a friend to start chatting <br /> and explore other entertaining features
        </Typography>

        {/* Call-to-action button */}
      
      </Container>
    </Box>
  );
};

export default AppLayout()(Home);
