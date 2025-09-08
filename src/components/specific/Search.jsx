// import { useInputValidation } from "6pp";
// import { Search as SearchIcon } from "@mui/icons-material";
// import {
//   Dialog,
//   DialogTitle,
//   InputAdornment,
//   List,
//   Stack,
//   TextField
// } from "@mui/material";
// import React, { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { useAsyncMutation } from "../../hooks/hook";
// import { useLazySearchUserQuery, useSendFriendRequestMutation } from "../../redux/api/api";
// import { setIsSearch } from "../../redux/reducers/misc";
// import UserItem from "../shared/UserItem";

// const Search = () => {

//   const { isSearch } = useSelector((state) => state.misc);

//   const [searchUser] = useLazySearchUserQuery();
//   const [sendFriendRequest, isLoadingSendFriendRequest] = useAsyncMutation(useSendFriendRequestMutation);

//   const dispatch = useDispatch();

  
//   const search = useInputValidation("");
  
//   const [users, setUsers] = useState([]);

//   const addFriendHandler = async (id) => {
//     sendFriendRequest("Sending Friend Request...", { userId: id});
    
//   };
//   const searchCloseHandler = () => dispatch(setIsSearch(false));

//   useEffect(() => {
//     const timeOutId =  setTimeout(() => {
//       searchUser(search.value)
//       .then(({data}) => setUsers(data.users))
//       .catch((e) => console.log(e));
//     }, 1000);
//     return () => {
//       clearTimeout(timeOutId);
//     };

//   }, [search.value]);
  
//   return (
//        <Dialog open={ isSearch } onClose={searchCloseHandler} >
//         <Stack p={"2rem"} direction={"column"} width={"25rem"}>
//           <DialogTitle textAlign={"center"}>Find People</DialogTitle>
//               <TextField
//               label=" "  
//               value={search.value}
//               onChange={search.changeHandler}
//               variant="outlined"
//               size="small" 
//               InputProps={{
//                 startAdornment: (
//                   <InputAdornment position="start">
//                     <SearchIcon />
//                   </InputAdornment>
//                 )

//               }}
//               />
//    <List>
//     {
//       users.map((i) => (
//         <UserItem user={i} key={i._id}
//          handler={addFriendHandler}
//           handlerIsLoading={isLoadingSendFriendRequest} />
//       ))
//     }


//    </List>
//         </Stack>
//        </Dialog>
//   );
// };

// export default Search;


import { useInputValidation } from "6pp";
import { Search as SearchIcon } from "@mui/icons-material";
import {
  Dialog,
  DialogTitle,
  InputAdornment,
  List,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useAsyncMutation } from "../../hooks/hook";
import {
  useLazySearchUserQuery,
  useSendFriendRequestMutation,
} from "../../redux/api/api";
import { setIsSearch } from "../../redux/reducers/misc";
import UserItem from "../shared/UserItem";

const Search = () => {
  const { isSearch } = useSelector((state) => state.misc);

  const [searchUser] = useLazySearchUserQuery();
  const [sendFriendRequest, isLoadingSendFriendRequest] = useAsyncMutation(
    useSendFriendRequestMutation
  );

  const dispatch = useDispatch();

  const search = useInputValidation("");
  const [users, setUsers] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  const addFriendHandler = async (id) => {
    sendFriendRequest("Sending Friend Request...", { userId: id });
  };

  const searchCloseHandler = () => dispatch(setIsSearch(false));

  useEffect(() => {
    if (!search.value.trim()) {
      setUsers([]); // clear users when search box empty
      return;
    }

    setIsSearching(true);

    const timeOutId = setTimeout(() => {
      searchUser(search.value)
        .then(({ data }) => {
          setUsers(data?.users || []);
          setIsSearching(false);
        })
        .catch((e) => {
          console.log(e);
          setIsSearching(false);
        });
    }, 800);

    return () => clearTimeout(timeOutId);
  }, [search.value]);

  return (
    <Dialog open={isSearch} onClose={searchCloseHandler}>
      <Stack p={"2rem"} direction={"column"} width={"25rem"}>
        <DialogTitle textAlign={"center"}>Find People</DialogTitle>
        <TextField
          placeholder="Search by name..."
          value={search.value}
          onChange={search.changeHandler}
          variant="outlined"
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <List>
          {isSearching && (
            <Typography textAlign="center" mt={2}>
              Searching...
            </Typography>
          )}

          {!isSearching && search.value.trim() && users.length === 0 && (
            <Typography textAlign="center" mt={2}>
              No users found
            </Typography>
          )}

          {users.map((i) => (
            <UserItem
              user={i}
              key={i._id}
              handler={addFriendHandler}
              handlerIsLoading={isLoadingSendFriendRequest}
            />
          ))}
        </List>
      </Stack>
    </Dialog>
  );
};

export default Search;
