import React, { useCallback, useEffect, useState } from "react";
import { useSocketStore } from "../store/useSocketStore";
import { useNavigate } from "react-router";

const Landing = () => {
  const [data, setData] = useState({ email: "", roomId: "" });
  const navigate = useNavigate();

  const socket = useSocketStore((state) => state.socket);

  useEffect(() => {
    console.log("Socket ready in Landing:", socket.id);
  }, [socket]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      socket.emit("start-stream", data);
      console.log("Emitted start-stream:", data);
    },
    [socket, data]
  );

  const handleRoomJoin = useCallback(
    ({ roomId }) => {
      navigate(`/room/${roomId}`);
    },
    [navigate]
  );

  useEffect(() => {
    socket.on("start-stream", handleRoomJoin);
    return () => {
      socket.off("start-stream", handleRoomJoin);
    };
  }, [socket, handleRoomJoin]);

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-gray-800 rounded-2xl shadow-xl p-8">
        {/* Header */}
        <h1 className="text-3xl font-bold text-center text-indigo-400 mb-6">
          🎥 Go Live
        </h1>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="emailInput"
              className="block text-sm font-medium text-gray-300 mb-1"
            >
              Email
            </label>
            <input
              type="email"
              id="emailInput"
              value={data.email}
              onChange={(e) => setData({ ...data, email: e.target.value })}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label
              htmlFor="roomId"
              className="block text-sm font-medium text-gray-300 mb-1"
            >
              Room ID
            </label>
            <input
              type="text"
              id="roomId"
              value={data.roomId}
              onChange={(e) => setData({ ...data, roomId: e.target.value })}
              className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter room ID"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-semibold transition shadow-md"
          >
            🚀 Go Live
          </button>
        </form>
      </div>
    </div>
  );
};

export default Landing;
