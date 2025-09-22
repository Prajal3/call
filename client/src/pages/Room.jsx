import { useParams } from "react-router";
import { useSocketStore } from "../store/useSocketStore";
import { useEffect, useCallback, useState } from "react";
import peer from "../service/peer";

const Room = () => {
  const { id } = useParams();
  const [remoteSocketId, setRemoteSocketId] = useState(null);
  const [myStream, setMyStream] = useState();
  const [remoteStream, setRemoteStream] = useState();
  const [incomingOffer, setIncomingOffer] = useState(null);

  const socket = useSocketStore((state) => state.socket);

  const handleUserJoined = useCallback(({ email, id: socketId }) => {
    console.log(`Email : ${email} and socket id : ${socketId}`);
    setRemoteSocketId(socketId);
  }, []);

  const handleCall = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: true,
    });
    const offer = await peer.getOffer();

    socket.emit("user-call", { to: remoteSocketId, offer });
    setMyStream(stream);
  }, [remoteSocketId, socket]);

  const handleIncomingCall = useCallback(
    async ({ from, offer }) => {
      setRemoteSocketId(from);
      setIncomingOffer({ from, offer });
      console.log(`Incoming call from`, from, offer);
    },
    []
  );

  const answerCall = useCallback(async () => {
    if (!incomingOffer) return;
    const { from, offer } = incomingOffer;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: true,
    });
    setMyStream(stream);

    for (const track of stream.getTracks()) {
      peer.peer.addTrack(track, stream);
    }

    const ans = await peer.getAnswer(offer);
    socket.emit("call-accepted", { to: from, ans });
    setIncomingOffer(null);
  }, [incomingOffer, socket]);

  const sendStream = useCallback(() => {
    for (const tarck of myStream.getTracks()) {
      peer.peer.addTrack(tarck, myStream);
    }
  }, [myStream]);

  const handleCallAccepted = useCallback(
    ({ ans }) => {
      peer.setLocalDescription(ans);
      console.log("Call-Accepted");
      sendStream();
    },
    [sendStream]
  );

  const handleNegotiationNeeded = useCallback(async () => {
    const offer = await peer.getOffer();
    console.log("negoneeded");

    socket.emit("peer-negotiation-needed", { to: remoteSocketId, offer });
  }, [remoteSocketId, socket]);

  const handleNegotiationIncoming = useCallback(
    async ({ from, offer }) => {
      const ans = await peer.getAnswer(offer);
      socket.emit("peer-negotiation-done", { to: from, ans });
    },
    [socket]
  );

  const handleNegotiationFinal = useCallback(async ({ ans }) => {
    await peer.setLocalDescription(ans);
    console.log("Final");
    setRemoteSocketId(null);
  }, []);

  useEffect(() => {
    peer.peer.addEventListener("negotiationneeded", handleNegotiationNeeded);

    return () => {
      peer.peer.removeEventListener("negotiationneeded", handleNegotiationNeeded);
    };
  }, [handleNegotiationNeeded]);

  useEffect(() => {
    peer.peer.addEventListener("track", async (ev) => {
      const recieverStream = ev.streams;
      setRemoteStream(recieverStream[0]);
    });
  }, []);

  useEffect(() => {
    socket.on("user-joined", handleUserJoined);
    socket.on("incoming-call", handleIncomingCall);
    socket.on("call-accepted", handleCallAccepted);
    socket.on("peer-negotiation-needed", handleNegotiationIncoming);
    socket.on("peer-negotiation-final", handleNegotiationFinal);

    return () => {
      socket.off("user-joined", handleUserJoined);
      socket.off("incoming-call", handleIncomingCall);
      socket.off("call-accepted", handleCallAccepted);
      socket.off("peer-negotiation-needed", handleNegotiationIncoming);
      socket.off("peer-negotiation-final", handleNegotiationFinal);
    };
  }, [
    socket,
    handleUserJoined,
    handleIncomingCall,
    handleCallAccepted,
    handleNegotiationIncoming,
    handleNegotiationFinal,
  ]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center py-6 px-4">
      <div className="w-full max-w-5xl space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-indigo-400">
            Room {id}
          </h1>
          <p
            className={`mt-2 text-lg ${
              remoteSocketId ? "text-green-400" : "text-red-400"
            }`}
          >
            {remoteSocketId ? "✅ Connected" : "❌ No one is in the room"}
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-4 justify-center">
          {myStream && (
            <button
              onClick={sendStream}
              className="px-5 py-2 rounded-2xl bg-blue-600 hover:bg-blue-700 transition shadow-md"
            >
              🎥 Send Stream
            </button>
          )}
          {remoteSocketId ? (
            <>
              <button
                onClick={handleCall}
                className="px-5 py-2 rounded-2xl bg-green-600 hover:bg-green-700 transition shadow-md"
              >
                📞 Call
              </button>
              {incomingOffer && (
                <button
                  onClick={answerCall}
                  className="px-5 py-2 rounded-2xl bg-yellow-600 hover:bg-yellow-700 transition shadow-md"
                >
                  ✅ Answer Call
                </button>
              )}
            </>
          ) : (
            <span className="text-gray-400 italic">Connect user to call</span>
          )}
        </div>

        {/* Streams Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* My Stream */}
          {myStream && (
            <div className="bg-gray-800 rounded-2xl p-4 shadow-lg flex flex-col items-center">
              <h3 className="text-xl font-semibold mb-2 text-indigo-300">
                My Stream
              </h3>
              <video
                autoPlay
                muted
                className="rounded-lg border border-gray-700 w-full max-h-[300px] object-cover"
                ref={(video) => {
                  if (video) video.srcObject = myStream;
                }}
              />
            </div>
          )}

          {/* Remote Stream */}
          {remoteStream && (
            <div className="bg-gray-800 rounded-2xl p-4 shadow-lg flex flex-col items-center">
              <h3 className="text-xl font-semibold mb-2 text-pink-300">
                Remote Stream
              </h3>
              <video
                autoPlay
                className="rounded-lg border border-gray-700 w-full max-h-[300px] object-cover"
                ref={(video) => {
                  if (video) video.srcObject = remoteStream;
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Room;
