


import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import './Nav.css';

const Nav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');
  const hideButtons = location.pathname === '/dashboard' || location.pathname === '/admin';

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    navigate('/');
  };

  return (
    <AppBar position="static" className="navbar">
      <Toolbar className="nav-toolbar">
        <Typography
          variant="h5"
          className="nav-title"
          onClick={() => navigate('/')}
          style={{ cursor: 'pointer' }}
        >
          📚 StudySync
        </Typography>

        {!hideButtons && (
          <Box className="nav-btn-group">
            <Link to="/login" className="nav-link">
              <Button className="pill-btn">Login</Button>
            </Link>
            <Link to="/signup" className="nav-link">
              <Button className="pill-btn filled">Sign Up</Button>
            </Link>
          </Box>
        )}

        {userRole && (
          <>
            <Typography variant="subtitle1" sx={{ marginLeft: 2, marginRight: 3 }}>
              {userRole === 'admin' ? '👑 Hi, Admin' : `👤 Hi, ${userName}`}
            </Typography>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Nav;




