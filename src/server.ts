import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const getSocket = () => {
  if (!socket) {
    console.log('Creating new socket connection...');
    socket = io();
  }
  return socket;
};