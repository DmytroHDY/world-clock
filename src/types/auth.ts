export interface User {
    id: string;
    email: string;
    role: "admin";
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface AuthSession {
    user: User;
    token: string;
    expiresAt: string;
}
