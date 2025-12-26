

import React, { useState, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import SocialAuthButtons from '../components/SocialAuthButtons'; // Re-use for consistency

export default function Register() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    
    // Get the register function from context
    const { register } = useContext(UserContext); 
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(''); // Clear previous errors

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        
        try {
            // Djoser requires 'email' and 'password'
            await register(email, password); 
            
            // Success: Navigate to login (or dashboard if you auto-login)
            alert("Registration successful! Please log in.");
            navigate('/login'); 
            
        } catch (err) {
            // Handle errors thrown from UserContext (e.g., email already exists)
            const errorData = err;
            if (errorData.email) {
                setError(`Email: ${errorData.email[0]}`);
            } else if (errorData.password) {
                setError(`Password: ${errorData.password[0]}`);
            } else if (errorData.detail) {
                setError(errorData.detail);
            } else {
                setError("An unknown error occurred during registration.");
            }
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center bg-gray-50/50">
            <div className="bg-white p-12 rounded-3xl shadow-xl w-full max-w-md">
                <div className="text-center mb-10">
                    <h2 className="font-serif text-3xl text-gray-800 uppercase tracking-widest">Create Account</h2>
                    <p className="text-xs text-gray-400 mt-2">Join us to earn points and exclusive benefits.</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-3 bg-red-100 text-red-700 text-sm rounded-xl border border-red-300">
                            {error}
                        </div>
                    )}
                    
                    {/* Email Input */}
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500 ml-2">Email Address</label>
                        <input 
                            type="email" 
                            className="w-full bg-gray-50 rounded-xl px-6 py-4 outline-none shadow-inner focus:ring-2 focus:ring-[#f3a5b5] transition-all"
                            placeholder="email@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    
                    {/* Password Input */}
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500 ml-2">Password</label>
                        <input 
                            type="password" 
                            className="w-full bg-gray-50 rounded-xl px-6 py-4 outline-none shadow-inner focus:ring-2 focus:ring-[#f3a5b5] transition-all"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                    
                    {/* Confirm Password Input */}
                    <div className="space-y-2">
                        <label className="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-500 ml-2">Confirm Password</label>
                        <input 
                            type="password" 
                            className="w-full bg-gray-50 rounded-xl px-6 py-4 outline-none shadow-inner focus:ring-2 focus:ring-[#f3a5b5] transition-all"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>
                    
                    <button className="w-full bg-[#f3a5b5] text-white py-5 rounded-xl uppercase text-[10px] font-black tracking-[0.3em] shadow-lg hover:bg-[#e894a4] hover:shadow-2xl transition-all flex items-center justify-center gap-3">
                        <UserPlus size={16} /> Register
                    </button>
                </form>
                
                <SocialAuthButtons /> 
            </div>
        </div>
    );
}