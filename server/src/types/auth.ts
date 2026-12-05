export interface User {
    id: string;
    email: string;
    role: "admin";
}

export interface UserRecord extends User {
    password_hash: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface LoginResponse {
    user: User;
    token: string;
    expiresAt: string;
}
