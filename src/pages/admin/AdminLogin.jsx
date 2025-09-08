// import { useInputValidation } from "6pp";
// import {
//   Button,
//   Container,
//   Paper,
//   TextField,
//   Typography,
// } from "@mui/material";
// import React, { useEffect } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { Navigate } from "react-router-dom";
// import { bgGradient } from "../../constants/color";
// import { adminLogin, getAdmin } from "../../redux/thunks/admin";

// const AdminLogin = () => {
//   const { isAdmin } = useSelector((state) => state.auth);
//   const dispatch = useDispatch();

//   const secretKey = useInputValidation("");

//   const submitHandler = (e) => {
//     e.preventDefault();
//     dispatch(adminLogin(secretKey.value));
//   };

//   useEffect(() => {
//     dispatch(getAdmin());
//   }, [dispatch]);
//   if (isAdmin) return <Navigate to="/admin/dashboard" />;

//   return (
//     <div
//       style={{
//         backgroundImage: bgGradient,
//       }}
//     >
//       <Container
//         component="main"
//         maxWidth="xs"
//         sx={{
//           height: "100vh",
//           display: "flex",
//           justifyContent: "center",
//           alignItems: "center",
//         }}
//       >
//         <Paper
//           elevation={3}
//           sx={{
//             padding: 4,
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//           }}
//         >
//           <Typography variant="h5">Admin Login</Typography>
//           <form
//             style={{
//               width: "100%",
//               marginTop: "1rem",
//             }}
//             onSubmit={submitHandler}
//           >
//             <TextField
//               required
//               fullWidth
//               label="Secret Key"
//               type="password"
//               margin="normal"
//               variant="outlined"
//               value={secretKey.value}
//               onChange={secretKey.changeHandler}
//             />
//             <Button
//               sx={{
//                 marginTop: "1rem",
//               }}
//               variant="contained"
//               color="primary"
//               type="submit"
//               fullWidth
//             >
//               Login
//             </Button>
//           </form>
//         </Paper>
//       </Container>
//     </div>
//   );
// };

// export default AdminLogin;



import { useInputValidation } from "6pp";
import {
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Avatar,
  Box,
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { bgGradient } from "../../constants/color";
import { adminLogin, getAdmin } from "../../redux/thunks/admin";

const AdminLogin = () => {
  const { isAdmin } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const secretKey = useInputValidation("");

  const submitHandler = (e) => {
    e.preventDefault();
    dispatch(adminLogin(secretKey.value));
  };

  useEffect(() => {
    dispatch(getAdmin());
  }, [dispatch]);

  if (isAdmin) return <Navigate to="/admin/dashboard" />;

  return (
    <div
      style={{
        backgroundImage: bgGradient,
        height: "100vh",
        display: "flex",
        alignItems: "center",
      }}
    >
      <Container component="main" maxWidth="xs">
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: "1.5rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            background: "rgba(255,255,255,0.95)",
            backdropFilter: "blur(6px)",
          }}
        >
          {/* Header */}
          <Avatar
            sx={{
              m: 1,
              bgcolor: "primary.main",
              width: 56,
              height: 56,
            }}
          >
            <LockOutlinedIcon fontSize="large" />
          </Avatar>
          <Typography component="h1" variant="h5" fontWeight="bold">
            Admin Login
          </Typography>

          {/* Form */}
          <Box
            component="form"
            onSubmit={submitHandler}
            sx={{ mt: 3, width: "100%" }}
          >
            <TextField
              required
              fullWidth
              label="Secret Key"
              type="password"
              margin="normal"
              variant="outlined"
              value={secretKey.value}
              onChange={secretKey.changeHandler}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "0.75rem",
                },
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 2,
                py: 1.2,
                borderRadius: "0.75rem",
                fontWeight: "bold",
                fontSize: "1rem",
                textTransform: "none",
                boxShadow: "0 4px 10px rgba(25,118,210,0.3)",
                "&:hover": {
                  boxShadow: "0 6px 14px rgba(25,118,210,0.5)",
                },
              }}
            >
              Login
            </Button>
          </Box>
        </Paper>
      </Container>
    </div>
  );
};

export default AdminLogin;
