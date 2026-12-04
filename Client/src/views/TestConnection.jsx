import { useEffect } from "react";
import { socket } from "../socket/socket";

function TestSocket() {

    useEffect(() => {
 console.log("User effect triggered");
        socket.connect();

        socket.on("connect", () => {
            console.log("Socket connected:", socket.id);
            console.log("Socket connection establish with server", socket.connected);
        });

        socket.on("disconnect", () => {
            console.log("Socket disconnected");
        });

        return () => {
            socket.off("connect");
            socket.off("disconnect");
            socket.disconnect();
        };

    }, []);

    return <h1>Socket Testing</h1>;
}

export default TestSocket;