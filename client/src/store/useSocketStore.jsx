import { create } from "zustand";
import { io } from "socket.io-client";

export const useSocketStore = create(() => {
    const socket = io("http://localhost:8000", {
        autoConnect: true, // connects automatically
    });

    socket.on("connect", () => {
        console.log("Connected to server with id:", socket.id);
    });

    socket.on("disconnect", () => {
        console.log("Socket disconnected");
    });

    return { socket }; // ✅ always return an object with socket
});
