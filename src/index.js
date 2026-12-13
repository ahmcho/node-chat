const fs = require('fs');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const socketio = require('socket.io');
const Filter = require('bad-words');
const {generateMessage, generateLocationMessage, generateAudioMessage,generatePictureMessage} = require('./utils/messages');
const {addUser,removeUser,getUser,getUsersInRoom} = require('./utils/users')
const app = express();
const server = http.createServer(app);
const io = socketio(server);

const port = process.env.PORT || 3000;
const publicDirectoryPath = path.join(__dirname, '../public');
const uploadsDirectoryPath = path.join(publicDirectoryPath, 'uploads');
const imageExtensions = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/gif': '.gif',
    'image/webp': '.webp'
};
const uploadedImagePattern = /^\/uploads\/[a-f0-9]{32}\.(png|jpg|gif|webp)$/;

app.use(express.static(publicDirectoryPath));

app.post('/upload', express.raw({ type: 'image/*', limit: '5mb' }), (req, res) => {
    const extension = imageExtensions[req.headers['content-type']];
    if (!extension || !Buffer.isBuffer(req.body)) {
        return res.status(400).send({ error: 'Only PNG, JPEG, GIF and WebP images are allowed' });
    }
    const name = crypto.randomBytes(16).toString('hex') + extension;
    fs.mkdir(uploadsDirectoryPath, { recursive: true }, (error) => {
        if (error) return res.status(500).send({ error: 'Upload failed' });
        fs.writeFile(path.join(uploadsDirectoryPath, name), req.body, (error) => {
            if (error) return res.status(500).send({ error: 'Upload failed' });
            res.send({ url: `/uploads/${name}` });
        });
    });
});

io.on('connection',(socket) => {
    console.log('New WebSocket connection');
    socket.on('join',(options, callback) => {
        const {error,user } = addUser({ id: socket.id, ...options });
        if(error){
            return callback(error); 
        }
        socket.join(user.room)
        socket.emit('message',generateMessage('Admin','Welcome!'));
        socket.broadcast.to(user.room).emit('message',generateMessage('Admin',`${user.username} has joined!`));
        io.to(user.room).emit('roomData', {
            room: user.room,
            users: getUsersInRoom(user.room)
        })
        callback();
    })

    socket.on('sendMessage', (message, callback) => {
        const filter = new Filter()
        const user = getUser(socket.id);
        if(filter.isProfane(message)){
            return callback('Profanity is not allowed!');
        }
        io.to(user.room).emit('message',generateMessage(user.username,message));
        callback()
    });

    socket.on('sendLocation',({latitude,longitude}, callback) => {
        const user = getUser(socket.id);
        io.to(user.room).emit('locationMessage', generateLocationMessage(user.username,`https://google.com/maps?q=${latitude},${longitude}`))
        callback();
    })
    
    socket.on('radio', blob =>  {
        const user = getUser(socket.id);
        io.to(user.room).emit('voice', generateAudioMessage(user.username, blob));
    });

    socket.on('picture', (url,callback) => {
        if (typeof url !== 'string' || !uploadedImagePattern.test(url)) {
            return callback('Invalid image');
        }
        const user = getUser(socket.id);
        io.to(user.room).emit('image', generatePictureMessage(user.username, url));
        callback();
    })
    
    socket.on('disconnect', () => {
        const user = removeUser(socket.id);
        if(user) {
            io.to(user.room).emit('message', generateMessage('Admin',`${user.username} has left!`));
            io.to(user.room).emit('roomData', {
                room: user.room,
                users: getUsersInRoom(user.room)
            })
        }
    })
})

server.listen(port, () => {
    console.log(`ChatApp is on on port ${port}!`);
})