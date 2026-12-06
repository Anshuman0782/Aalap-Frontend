import React from "react";
import { createContext, useContext, useEffect, useMemo } from "react";
import io from "socket.io-client";
import { server } from "./constants/config";
import { getToken } from "./lib/authToken";


const SocketContext = createContext();

const getSocket = () => useContext(SocketContext);

const SocketProvider = ({ children }) => {
    const socket = useMemo(
        () =>
            io(server, {
                withCredentials: true,
                autoConnect: false,
                // Read the token on every (re)connect
                auth: (cb) => cb({ token: getToken() }),
            }),
        []
    );

    // Close the connection when leaving the logged-in area (e.g. logout)
    useEffect(() => {
        socket.connect();
        return () => socket.disconnect();
    }, [socket]);
    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
           
    );
};

export { SocketProvider, getSocket };
