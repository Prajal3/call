import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // adjust for your frontend
    },
});

let emailToSocketMap = new Map()
let socketToEmailMap = new Map()

io.on("connection", (socket) => {
    console.log("a user connected:", socket.id);
    
    socket.on("start-stream", (data) => {
        const { email, roomId } = data;

        emailToSocketMap.set(email, socket.id);
        socketToEmailMap.set(socket.id, email);

        // Join the room first
        socket.join(roomId);

        // Broadcast to other users in the room
        io.to(roomId).emit("user-joined", { email, id: socket.id });

        // Send back start-stream event to the sender
        socket.emit("start-stream", data);
    });

    socket.on("user-call", ({to, offer})=> {
        io.to(to).emit("incoming-call", {from: socket.id, offer})
    })

    socket.on("call-accepted", ({to, ans})=>{
        io.to(to).emit("call-accepted", { from: socket.id, ans })
    })

    socket.on("peer-negotiation-needed", ({to, offer})=>{
        io.to(to).emit("peer-negotiation-needed", {from: socket.id, offer})
    })

    socket.on("peer-negotiation-done", ({to, ans})=>{
        io.to(to).emit("peer-negotiation-final", {from: socket.id, ans})
    })

    socket.on("disconnect", () => {
        console.log("user disconnected:", socket.id);

    });
})

httpServer.listen(8000, () => {
    console.log("Server is running on http://localhost:3000");
});
