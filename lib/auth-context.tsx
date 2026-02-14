'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export type UserRole = 'owner' | 'staff';

interface AuthUser {
    name: string;
    email: string;
    role: UserRole;
}

// Owner emails — everyone else who logs in is staff
const OWNER_EMAILS = ['naman@gmail.com'];

interface AuthContextType {
    user: AuthUser;
    login: (name: string, email: string) => void;
    logout: () => void;
    isOwner: boolean;
    isStaff: boolean;
    isLoggedIn: boolean;
}

const DEFAULT_USER: AuthUser = { name: 'Guest', email: '', role: 'staff' };

const AuthContext = createContext<AuthContextType>({
    user: DEFAULT_USER,
    login: () => { },
    logout: () => { },
    isOwner: false,
    isStaff: false,
    isLoggedIn: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<AuthUser>(DEFAULT_USER);
    const router = useRouter();

    useEffect(() => {
        const stored = localStorage.getItem('careops_user');
        if (stored) {
            try {
                setUser(JSON.parse(stored));
            } catch {
                localStorage.removeItem('careops_user');
            }
        }
    }, []);

    const login = (name: string, email: string) => {
        const role: UserRole = OWNER_EMAILS.includes(email.toLowerCase().trim()) ? 'owner' : 'staff';
        const newUser: AuthUser = { name, email, role };
        setUser(newUser);
        localStorage.setItem('careops_user', JSON.stringify(newUser));
        router.push('/dashboard');
    };

    const logout = () => {
        setUser(DEFAULT_USER);
        localStorage.removeItem('careops_user');
        router.push('/dashboard');
    };

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            isOwner: user.role === 'owner',
            isStaff: user.role === 'staff' && user.email !== '',
            isLoggedIn: user.email !== '',
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
