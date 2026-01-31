import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  AppBar,
  Toolbar,
  CircularProgress,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Card,
  CardContent,
  Divider,
  LinearProgress,
  Chip,
  Button,
  Alert,
} from '@mui/material';
import {
  Menu as MenuIcon,
  School,
  Assessment,
  CheckCircle,
  PendingActions,
  Logout as LogoutIcon,
  Person,
  Campaign,
  EventNote,
  Brightness4,
  Brightness7,
  Event,
  TrendingUp,
  EmojiEvents,
  Bolt,
  Info,
} from '@mui/icons-material';
import { logout, rehydrateAuth } from '../redux/slices/authSlice';
import { useTheme as useCustomTheme } from '../contexts/ThemeContext';
import apiClient from '../services/apiClient';
import DashboardSkeleton from '../components/Skeletons/DashboardSkeleton';

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const { mode, toggleTheme } = useCustomTheme();

  const [stats, setStats] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Mock consistent data with other modules
  const generateMockDashboardData = () => {
    const subjects = [
      { name: 'Mathematics', attended: 18, total: 20, internal: 45, external: 78, total_marks: 123 },
      { name: 'Physics', attended: 16, total: 20, internal: 42, external: 72, total_marks: 114 },
      { name: 'Chemistry', attended: 14, total: 20, internal: 38, external: 68, total_marks: 106 },
      { name: 'Programming', attended: 12, total: 20, internal: 48, external: 85, total_marks: 133 },
    ];

    const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
    const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
    const attendancePercentage = (totalAttended / totalClasses) * 100;

    const gradeScale = {
      'A+': { min: 90, points: 4.0 },
      'A': { min: 85, points: 4.0 },
      'B+': { min: 80, points: 3.5 },
      'B': { min: 75, points: 3.0 },
      'C+': { min: 70, points: 2.5 },
      'C': { min: 65, points: 2.0 },
      'D': { min: 55, points: 1.0 },
      'F': { min: 0, points: 0.0 },
    };

    const subjectsWithGrades = subjects.map((subject) => {
      const percentage = ((subject.total_marks / 150) * 100).toFixed(2);
      let grade = 'F';
      for (const [g, range] of Object.entries(gradeScale)) {
        if (percentage >= range.min) {
          grade = g;
          break;
        }
      }
      return { ...subject, percentage: parseFloat(percentage), grade };
    });

    const totalGradePoints = subjectsWithGrades.reduce((sum, s) => sum + gradeScale[s.grade].points, 0);
    const gpa = (totalGradePoints / subjectsWithGrades.length).toFixed(2);
    const cgpa = (parseFloat(gpa) * 0.95).toFixed(2);

    // Calculate academic health score (0-100)
    const attendanceScore = Math.min(attendancePercentage, 100);
    const gpaScore = parseFloat(gpa) * 12.5; // 4.0 * 12.5 = 50 max
    const academicHealth = Math.round((attendanceScore * 0.4 + gpaScore * 0.6));

    return {
      attendance: Math.round(attendancePercentage),
      classesAttended: totalAttended,
      totalClasses: totalClasses,
      gpa: parseFloat(gpa),
      cgpa: parseFloat(cgpa),
      semester: 1,
      pendingODs: 1,
      approvedODs: 3,
      subjects: subjectsWithGrades,
      academicHealth: Math.min(academicHealth, 100),
      attendanceTrend: 'up', // up, down, stable
    };
  };

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!user && isAuthenticated) {
      dispatch(rehydrateAuth());
    }

    fetchDashboardData();
  }, [isAuthenticated, user, navigate, dispatch]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Use mock data for consistency with other modules
      const mockStats = generateMockDashboardData();
      setStats(mockStats);
      
      // Try to fetch announcements from API
      try {
        const announcementsRes = await apiClient.get('/dashboard/announcements?limit=10');
        setAnnouncements(announcementsRes.data.announcements);
      } catch {
        // Use mock announcements if API fails
        setAnnouncements([
          {
            title: 'Mid-Semester Exam Schedule',
            content: 'Mathematics and Physics exams scheduled for January 15, 2026.',
            createdAt: new Date(2026, 0, 7).toISOString(),
          },
          {
            title: 'Guest Lecture on AI',
            content: 'Dr. Smith will deliver a lecture on Introduction to Machine Learning on January 20.',
            createdAt: new Date(2026, 0, 5).toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error('Dashboard Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const getAcademicHealthColor = (score) => {
    if (score >= 80) return '#4caf50';
    if (score >= 60) return '#ff9800';
    return '#f44336';
  };

  const getAcademicHealthStatus = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Needs Improvement';
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 85) return '#4caf50';
    if (percentage >= 75) return '#ff9800';
    return '#f44336';
  };

  const getGradeColor = (grade) => {
    const gradeColors = {
      'A+': '#4caf50',
      'A': '#66bb6a',
      'B+': '#81c784',
      'B': '#ffd54f',
      'C+': '#ffb74d',
      'C': '#ff9800',
      'D': '#ff7043',
      'F': '#f44336',
    };
    return gradeColors[grade] || '#9e9e9e';
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  const iconColors = {
    attendance: '#4caf50',
    gpa: '#2196f3',
    pending: '#ff9800',
    cgpa: '#9c27b0',
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* AppBar */}
      <AppBar position="static" elevation={1}>
        <Toolbar>
          <IconButton edge="start" color="inherit" onClick={toggleDrawer}>
            <MenuIcon />
          </IconButton>

          <Typography
            variant="h6"
            component="div"
            sx={{
              flexGrow: 1,
              textAlign: 'center',
              fontWeight: 600,
              letterSpacing: 1,
            }}
          >
            REC Counsellor's Spot
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <IconButton color="inherit" onClick={toggleTheme} sx={{ mr: 1 }}>
              {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
            </IconButton>

            <Person />
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {user?.firstName} {user?.lastName}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                {user?.role}
              </Typography>
            </Box>
            <IconButton color="inherit" onClick={handleLogout} sx={{ ml: 1 }}>
              <LogoutIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Side Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer}>
        <Box sx={{ width: 280, pt: 2 }}>
          <Typography variant="h6" sx={{ px: 3, mb: 2, fontWeight: 700 }}>
            Navigation
          </Typography>
          <Divider />
          <List>
            <ListItem
              button
              onClick={() => {
                navigate('/attendance');
                setDrawerOpen(false);
              }}
            >
              <ListItemIcon>
                <School color="primary" />
              </ListItemIcon>
              <ListItemText primary="View Attendance" />
            </ListItem>
            <ListItem
              button
              onClick={() => {
                navigate('/marks');
                setDrawerOpen(false);
              }}
            >
              <ListItemIcon>
                <Assessment sx={{ color: '#9c27b0' }} />
              </ListItemIcon>
              <ListItemText primary="View Marks" />
            </ListItem>
            <ListItem
              button
              onClick={() => {
                navigate('/od-requests');
                setDrawerOpen(false);
              }}
            >
              <ListItemIcon>
                <EventNote sx={{ color: '#ff9800' }} />
              </ListItemIcon>
              <ListItemText primary="OD Requests" />
            </ListItem>
            <ListItem button onClick={() => { navigate('/event-tracker'); setDrawerOpen(false); }}>
              <ListItemIcon><Event sx={{ color: '#ff5722' }} /></ListItemIcon>
              <ListItemText primary="Event Tracker" />
            </ListItem>

          </List>
        </Box>
      </Drawer>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ py: 3 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* 4 Quick Stat Cards */}
          <Grid container spacing={2}>
            {/* Attendance */}
            <Grid item xs={12} sm={6} md={3}>
              <Card
                elevation={2}
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  background: `linear-gradient(135deg, ${getAttendanceColor(stats?.attendance)}20, ${getAttendanceColor(stats?.attendance)}05)`,
                  border: `2px solid ${getAttendanceColor(stats?.attendance)}`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3,
                  },
                }}
              >
                <CardContent sx={{ textAlign: 'center', py: 3 }}>
                  <School sx={{ fontSize: 40, color: getAttendanceColor(stats?.attendance), mb: 1.5 }} />
                  <Typography variant="h3" fontWeight="800" sx={{ mb: 0.5, color: 'text.primary' }}>
                    {stats?.attendance || 0}%
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    Attendance
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stats?.classesAttended || 0}/{stats?.totalClasses || 0} classes
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Current GPA */}
            <Grid item xs={12} sm={6} md={3}>
              <Card
                elevation={2}
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  background: 'linear-gradient(135deg, #2196f320, #2196f305)',
                  border: '2px solid #2196f3',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3,
                  },
                }}
              >
                <CardContent sx={{ textAlign: 'center', py: 3 }}>
                  <Assessment sx={{ fontSize: 40, color: '#2196f3', mb: 1.5 }} />
                  <Typography variant="h3" fontWeight="800" sx={{ mb: 0.5, color: 'text.primary' }}>
                    {stats?.gpa?.toFixed(2) || '0.00'}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    Current GPA
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Semester {stats?.semester || 1}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Pending OD */}
            <Grid item xs={12} sm={6} md={3}>
              <Card
                elevation={2}
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  background: 'linear-gradient(135deg, #ff980020, #ff980005)',
                  border: '2px solid #ff9800',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3,
                  },
                }}
              >
                <CardContent sx={{ textAlign: 'center', py: 3 }}>
                  <PendingActions sx={{ fontSize: 40, color: '#ff9800', mb: 1.5 }} />
                  <Typography variant="h3" fontWeight="800" sx={{ mb: 0.5, color: 'text.primary' }}>
                    {stats?.pendingODs || 0}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    Pending OD
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stats?.approvedODs || 0} Approved
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Cumulative CGPA */}
            <Grid item xs={12} sm={6} md={3}>
              <Card
                elevation={2}
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  background: 'linear-gradient(135deg, #9c27b020, #9c27b005)',
                  border: '2px solid #9c27b0',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 3,
                  },
                }}
              >
                <CardContent sx={{ textAlign: 'center', py: 3 }}>
                  <CheckCircle sx={{ fontSize: 40, color: '#9c27b0', mb: 1.5 }} />
                  <Typography variant="h3" fontWeight="800" sx={{ mb: 0.5, color: 'text.primary' }}>
                    {stats?.cgpa?.toFixed(2) || '0.00'}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                    Cumulative CGPA
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Overall Performance
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', gap: 3 }}>
            {/* LEFT SECTION */}
            <Box sx={{ flex: '0 0 65%' }}>
              {/* Academic Health Score */}
              <Card elevation={2} sx={{ borderRadius: 3, mb: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Bolt sx={{ mr: 1.5, color: 'primary.main', fontSize: 28 }} />
                      <Box>
                        <Typography variant="h6" fontWeight="700" color="text.primary">
                          Academic Health Score
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Based on attendance & GPA
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      label={getAcademicHealthStatus(stats?.academicHealth)}
                      sx={{
                        backgroundColor: getAcademicHealthColor(stats?.academicHealth),
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                      }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CircularProgress
                      variant="determinate"
                      value={stats?.academicHealth || 0}
                      size={100}
                      sx={{
                        color: getAcademicHealthColor(stats?.academicHealth),
                      }}
                    />
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h4" fontWeight="800" color="text.primary">
                        {stats?.academicHealth || 0}/100
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={stats?.academicHealth || 0}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          mt: 1,
                          bgcolor: mode === 'dark' ? '#333333' : '#e0e0e0',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: getAcademicHealthColor(stats?.academicHealth),
                            borderRadius: 4,
                          },
                        }}
                      />
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                        {stats?.academicHealth >= 80
                          ? 'Keep up the excellent work!'
                          : stats?.academicHealth >= 60
                          ? 'Good progress! Focus on improving weaker areas.'
                          : 'Attention needed! Increase attendance and study effort.'}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>

              {/* Subject Performance Summary */}
              <Card elevation={2} sx={{ borderRadius: 3, mb: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <TrendingUp sx={{ mr: 1.5, color: 'primary.main', fontSize: 28 }} />
                    <Typography variant="h6" fontWeight="700" color="text.primary">
                      Subject-wise Performance
                    </Typography>
                  </Box>
                  <Divider sx={{ mb: 2 }} />
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {stats?.subjects?.map((subject, index) => (
                      <Box key={index}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography variant="body2" fontWeight={600} color="text.primary">
                            {subject.name}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                            <Typography variant="body2" fontWeight="700" sx={{ color: getGradeColor(subject.grade), minWidth: 40 }}>
                              {subject.percentage.toFixed(1)}%
                            </Typography>
                            <Chip
                              label={subject.grade}
                              size="small"
                              sx={{
                                backgroundColor: getGradeColor(subject.grade),
                                color: '#fff',
                                fontWeight: 700,
                                width: 40,
                              }}
                            />
                          </Box>
                        </Box>
                        <LinearProgress
                          variant="determinate"
                          value={subject.percentage}
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: mode === 'dark' ? '#333333' : '#e0e0e0',
                            '& .MuiLinearProgress-bar': {
                              bgcolor: getGradeColor(subject.grade),
                              borderRadius: 3,
                            },
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </CardContent>
              </Card>

              {/* Counsellor Details */}
              <Card elevation={2} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Person sx={{ mr: 1.5, color: 'primary.main', fontSize: 28 }} />
                    <Typography variant="h6" fontWeight="700" color="text.primary">
                      Counsellor Details
                    </Typography>
                  </Box>
                  <Divider sx={{ mb: 2 }} />
                  {user?.counsellorId ? (
                    <Box>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                        Name
                      </Typography>
                      <Typography variant="body1" fontWeight={600} gutterBottom color="text.primary">
                        {user.counsellorId.firstName} {user.counsellorId.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5, mt: 1 }}>
                        Email
                      </Typography>
                      <Typography variant="body2" color="primary.main" sx={{ wordBreak: 'break-all' }}>
                        {user.counsellorId.email}
                      </Typography>
                    </Box>
                  ) : (
                    <Alert severity="info">No counsellor assigned yet. Contact administration.</Alert>
                  )}
                </CardContent>
              </Card>
            </Box>

            {/* RIGHT SECTION - Recent Updates */}
            <Box sx={{ flex: '0 0 calc(35% - 24px)' }}>
              <Paper
                elevation={2}
                sx={{
                  p: 3,
                  borderRadius: 3,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Campaign sx={{ mr: 1.5, color: 'primary.main', fontSize: 28 }} />
                  <Typography variant="h6" fontWeight="700" color="text.primary">
                    Recent Updates
                  </Typography>
                </Box>
                <Divider sx={{ mb: 3 }} />

                {announcements.length === 0 ? (
                  <Box
                    sx={{
                      textAlign: 'center',
                      py: 10,
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                    }}
                  >
                    <Campaign sx={{ fontSize: 80, color: mode === 'dark' ? '#555555' : '#bdbdbd', mb: 2, mx: 'auto' }} />
                    <Typography variant="body1" color="text.secondary">
                      No announcements available
                    </Typography>
                  </Box>
                ) : (
                  <Box sx={{ flex: 1, overflow: 'auto', pr: 1 }}>
                    {announcements.map((announcement, index) => (
                      <Paper
                        key={index}
                        elevation={0}
                        sx={{
                          p: 2.5,
                          mb: 2,
                          bgcolor: mode === 'dark' ? '#242424' : '#f9f9f9',
                          borderRadius: 2,
                          borderLeft: `4px solid ${mode === 'dark' ? '#42a5f5' : '#1976d2'}`,
                          transition: 'all 0.2s',
                          '&:hover': {
                            bgcolor: mode === 'dark' ? '#2a2a2a' : '#f0f0f0',
                            transform: 'translateX(4px)',
                          },
                        }}
                      >
                        <Typography variant="subtitle2" fontWeight="700" gutterBottom color="text.primary">
                          {announcement.title}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1, lineHeight: 1.6 }}>
                          {announcement.content}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                          {new Date(announcement.createdAt).toLocaleDateString()}
                        </Typography>
                      </Paper>
                    ))}
                  </Box>
                )}
              </Paper>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Dashboard;
