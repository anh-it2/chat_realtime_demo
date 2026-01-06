export interface User {
    name: string
}

export interface SavedUser {
    id: string
    userName: string
    status: string
}

export interface Message {
    id: string;
    text: string;
    senderId: string;
    timestamp: Date;
}