// src/context/UserContext.js

import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/'; // Base URL for the entire backend (includes /auth/)

export const UserContext = createContext();

// Create an instance of Axios for cleaner, repetitive API calls
const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const UserProvider = ({ children }) => {
    // State to hold the detailed profile data (username, tier, points)
    const [user, setUser] = useState(null); 
    const [loading, setLoading] = useState(true);
    // Use 'access_token' for consistency with JWT standard
    const [token, setToken] = useState(localStorage.getItem('access_token'));

    // --- UTILITIES ---

    // 1. Function to set the Authorization header for API calls
    const setAuthHeader = (authToken) => {
        if (authToken) {
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
            localStorage.setItem('access_token', authToken);
        } else {
            delete apiClient.defaults.headers.common['Authorization'];
            localStorage.removeItem('access_token');
        }
    };

    const updateProfile = async (data) => {
        try {
            // Note: Uses 'auth/users/me/' endpoint from djoser (PATCH method)
            const res = await apiClient.patch('auth/users/me/', data);
            
            // Assuming successful update, refresh the local user state
            setUser(res.data);
            return res.data; 
        } catch (error) {
            console.error("Profile update failed:", error.response?.data || error.message);
            throw error.response?.data || { detail: "Profile update failed." };
        }
    };

    // 2. Fetch the user's detailed profile (tier, points, username)
    const fetchUserProfile = async (authToken) => {
        if (!authToken) {
            setUser(null);
            setLoading(false);
            return;
        }

        try {
            // Use the API client we configured
            const res = await apiClient.get('api/me/'); 
            setUser(res.data);
        } catch (error) {
            console.error("Failed to fetch user profile, clearing token:", error);
            // Token is likely invalid or expired
            setToken(null); 
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    // --- CORE EFFECTS ---

    // Effect 1: On component mount, check for an existing token and fetch profile
    useEffect(() => {
        if (token) {
            setAuthHeader(token);
            fetchUserProfile(token);
        } else {
            setLoading(false);
        }
    }, [token]);

    // --- AUTH ACTIONS ---

    const login = async (email, password) => {
        setLoading(true);
        try {
            // Note: Uses 'auth/token/' endpoint from djoser/simplejwt
            const res = await apiClient.post('auth/token/login/', { email, password }); 
            const newToken = res.data.access; 
            
            setToken(newToken); // Triggers Effect 1 to set header and fetch profile
            return true;
        } catch (error) {
            console.error("Login failed:", error);
            setLoading(false);
            throw error;
        }
    };
    
    // Function to handle social login redirect/exchange logic (future use)
    const socialLogin = (authToken) => {
        setToken(authToken);
        // fetchUserProfile will run automatically via useEffect
    };

    const logout = () => {
        setAuthHeader(null); // Clears token from localStorage and header
        setToken(null);
        setUser(null);
        // Note: djoser has an optional 'auth/token/logout/' endpoint if needed
    };

    const changePassword = async (newPassword, currentPassword) => {
        try {
            // Note: Uses 'auth/users/set_password/' endpoint from djoser (POST method)
            await apiClient.post('auth/users/set_password/', {
                new_password: newPassword,
                current_password: currentPassword,
            });
            // Password change succeeded (no content usually returned)
            return true;
        } catch (error) {
            console.error("Password change failed:", error.response?.data || error.message);
            // Djoser errors usually include messages like 'Invalid password'
            throw error.response?.data || { detail: "Password change failed." };
        }
    };

    const register = async (email, password) => {
        try {
            // Note: Uses 'auth/users/' endpoint from djoser
             await apiClient.post('auth/users/', { 
                email, 
                password 
                
            });
    // --- CONTEXT PROVIDER ---
            return true;
        } catch (error) {
                    // Djoser typically returns error messages in error.response.data
                    console.error("Registration failed:", error.response?.data || error.message);
                    // Throw the specific error data so the component can display it
                    throw error.response?.data || { detail: "Registration failed." }; 
                }
    };

    return (
        <UserContext.Provider value={{ 
            user, 
            login, 
            logout, 
            loading, 
            fetchUserProfile, 
            apiClient, // Provide the configured API client
            token,
            socialLogin,
            register,
            updateProfile,
            changePassword,
        }}>
            {children}
        </UserContext.Provider>
    );
};