import React from 'react';
import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Divider,
  Typography,
  Box,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Work as WorkIcon,
  TrendingUp as TrendingIcon,
  AttachMoney as SalaryIcon,
  Business as IndustryIcon,
  LocationOn as LocationIcon,
  Timeline as ForecastIcon,
  Assessment as ReportIcon,
  Psychology as AIIcon,
  CompareArrows as GapIcon,
  People as ExperienceIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DRAWER_WIDTH = 260;

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { text: 'Job Management', icon: <WorkIcon />, path: '/jobs', roles: ['admin'] },
  { text: 'Trending Skills', icon: <TrendingIcon />, path: '/trending-skills' },
  { text: 'Salary Analytics', icon: <SalaryIcon />, path: '/salary-analytics' },
  { text: 'Industry Analytics', icon: <IndustryIcon />, path: '/industry-analytics' },
  { text: 'Location Analytics', icon: <LocationIcon />, path: '/location-analytics' },
  { text: 'Experience Analysis', icon: <ExperienceIcon />, path: '/experience-analysis' },
  { text: 'AI Trends', icon: <AIIcon />, path: '/ai-trends' },
  { text: 'Skill Gap', icon: <GapIcon />, path: '/skill-gap' },
  { text: 'Forecasting', icon: <ForecastIcon />, path: '/forecasting' },
  { text: 'Reports', icon: <ReportIcon />, path: '/reports' },
];

const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const filteredItems = menuItems.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: DRAWER_WIDTH,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          bgcolor: '#1a237e',
          color: 'white',
        },
      }}
    >
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 1 }}>
          <TrendingIcon sx={{ color: '#64b5f6' }} />
          <Typography variant="h6" noWrap sx={{ fontWeight: 700, color: 'white' }}>
            Job Analytics
          </Typography>
        </Box>
      </Toolbar>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.12)' }} />
      <List sx={{ px: 1 }}>
        {filteredItems.map((item) => (
          <ListItemButton
            key={item.text}
            onClick={() => navigate(item.path)}
            selected={location.pathname === item.path}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              '&.Mui-selected': {
                bgcolor: 'rgba(255,255,255,0.15)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              },
              '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
            }}
          >
            <ListItemIcon sx={{ color: 'rgba(255,255,255,0.7)', minWidth: 40 }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.text}
              primaryTypographyProps={{ fontSize: '0.875rem' }}
            />
          </ListItemButton>
        ))}
      </List>
    </Drawer>
  );
};

export default Sidebar;
