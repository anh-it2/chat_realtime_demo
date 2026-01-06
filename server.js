import next from "next";
import { createServer } from "node:http";
import { Server } from "socket.io";

const hostname = "localhost";
const port = 3000;
const dev = process.env.NODE_ENV !== "production";

const app = next({hostname, port, dev});

app.prepare().then(() => {
    const httpServer = createServer(app.getRequestHandler());
    const io = new Server(httpServer);

    const onlineUsers = new Map();

    io.on('connection', (socket) => {
        console.log(`user login ${socket.id}`);

        socket.on('join:group',(userName) => {
            socket.data.userName = userName
            socket.join(userName)
            onlineUsers.set(userName, {id: userName, userName: userName, status: 'online'});

            io.emit('list_online_user', Array.from(onlineUsers.values()));
        })

        socket.on('private message', ({recipientId, text, senderId, timestamp, messageId}) => {
            console.log(`gửi: ${senderId} nhận: ${recipientId}`)
            io.to(recipientId).emit('private message', {text, senderId, timestamp, messageId})
        })

        socket.on('disconnect', () => {
            onlineUsers.delete(socket.data.userName)
            io.emit('list_online_user', Array.from(onlineUsers.values()));
        })
    })

    httpServer.listen(port, () => {
        console.log(`Server running at http://${hostname}:${port}`);
    })
})