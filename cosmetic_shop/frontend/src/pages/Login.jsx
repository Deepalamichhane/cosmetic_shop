import React, { useState, useContext } from 'react';
import { UserContext } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import SocialAuthButtons from '../components/SocialAuthButtons';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(UserContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({ email: email, password: password });
      navigate('/dashboard'); // Redirect to dashboard after login
    } catch (err) {
      alert("Invalid credentials. Please try again.");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gray-50/50">
      <div className="bg-white p-12 rounded-3xl shadow-xl w-full max-w-md">
        <div className="text-center mb-10">
          <h2 className="font-serif text-3xl text-gray-800 uppercase tracking-widest">Welcome Back</h2>
          <p className="text-xs text-gray-400 mt-2">Enter your details to access your sanctuary.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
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
          <button className="w-full bg-gray-900 text-white py-5 rounded-xl uppercase text-[10px] font-black tracking-[0.3em] shadow-lg hover:bg-black hover:shadow-2xl transition-all flex items-center justify-center gap-3">
            <LogIn size={16} /> Sign In
          </button>
        </form>
        <SocialAuthButtons/>


      </div>
    </div>
  );
}