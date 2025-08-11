import React, { useState } from 'react';
import { TextField, Button, Typography } from '@mui/material';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      if (res.data.role === 'admin') {
        localStorage.setItem('userRole', 'admin');
        localStorage.setItem('userName', res.data.name || 'Admin');
        navigate('/admin');
      } else if (res.data.role === 'user') {
        localStorage.setItem('userRole', 'user');
        localStorage.setItem('userId', res.data.userId);
        localStorage.setItem('userName', res.data.name);
        localStorage.setItem('userEmail', email);
        navigate('/dashboard');
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <Typography variant="h5" className="login-title">
          Login
        </Typography>
        <TextField
          label="Email"
          variant="outlined"
          className="input-field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="Password"
          type="password"
          variant="outlined"
          className="input-field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button
          variant="contained"
          className="login-button"
          onClick={handleLogin}
        >
          Login
        </Button>
      </div>
    </div>
  );
};

export default Login;

