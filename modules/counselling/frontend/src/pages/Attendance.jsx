import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useSnackbar } from 'notistack';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  AppBar,
  Toolbar,
  LinearProgress,
  CircularProgress,
  IconButton,
  Card,
  CardContent,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
} from '@mui/material';
import {
  Menu as MenuIcon,
  School,
  CheckCircle,
  Cancel,
  CalendarToday,
  TrendingUp,
  Assessment,
  EventNote,
  Brightness4,
  Brightness7,
  Event,
  WarningAmber,
  Info,
  BarChart as BarChartIcon,
} from '@mui/icons-material';
import { useTheme as useCustomTheme } from '../contexts/ThemeContext';
import attendanceAPI from '../services/attendanceAPI';
import AttendanceSkeleton from '../components/Skeletons/AttendanceSkeleton';


function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`attendance-tabpanel-${index}`}
      aria-labelledby={`attendance-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const Attendance = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { enqueueSnackbar } = useSnackbar();
  const { mode, toggleTheme } = useCustomTheme();

  const [attendance, setAttendance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  // Mock attendance data for 3 subjects
  const generateMockAttendanceData = () => {
    const subjects = [
      {
        name: 'Mathematics',
        attended: 18,
        total: 20,
      },
      {
        name: 'Physics',
        attended: 16,
        total: 20,
      },
      {
        name: 'Chemistry',
        attended: 14,
        total: 20,
      },
    ];

    const totalAttended = subjects.reduce((sum, s) => sum + s.attended, 0);
    const totalClasses = subjects.reduce((sum, s) => sum + s.total, 0);
    const overallPercentage = (totalAttended / totalClasses) * 100;

    return {
      overallPercentage,
      totalAttended,
      totalClasses,
      totalMissed: totalClasses - totalAttended,
      subjects,
      lastUpdated: new Date().toISOString(),
    };
  };

  useEffect(() => {
    if (user?.role === 'student') {
      fetchAttendance();
    } else {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      // Use mock data instead of API call
      const mockData = generateMockAttendanceData();
      setAttendance(mockData);
    } catch (err) {
      console.error('Attendance Error:', err);
      enqueueSnackbar(err.response?.data?.message || 'Failed to load attendance data', {
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const getAttendanceColor = (percentage) => {
    if (percentage >= 85) return '#4caf50';
    if (percentage >= 75) return '#ff9800';
    return '#f44336';
  };

  const getAttendanceStatus = (percentage) => {
    if (percentage >= 85) return { label: 'Excellent', color: 'success' };
    if (percentage >= 75) return { label: 'Good', color: 'warning' };
    return { label: 'At Risk', color: 'error' };
  };

  const generateMockHistoryData = () => {
    const data = [];
    const subjectNames = ['Mathematics', 'Physics', 'Chemistry'];
    
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Simulate attendance: ~80% chance of present
      const isPresent = Math.random() > 0.2;
      const subjectIndex = data.length % 3;
      
      data.push({
        date: date.toLocaleDateString('en-IN'),
        subject: subjectNames[subjectIndex],
        status: isPresent ? 'Present' : 'Absent',
        time: '09:00 AM',
      });
    }
    return data;
  };

  if (loading) {
    return <AttendanceSkeleton />;
  }

  const overallPercentage = attendance?.overallPercentage || 0;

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
            Attendance Report
          </Typography>

          <IconButton color="inherit" onClick={toggleTheme}>
            {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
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
                navigate('/dashboard');
                setDrawerOpen(false);
              }}
            >
              <ListItemIcon>
                <School color="primary" />
              </ListItemIcon>
              <ListItemText primary="Dashboard" />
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

      <Container maxWidth="xl" sx={{ py: 3 }}>
        {/* Quick Stats Row */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {/* Overall Attendance Card */}
          <Grid item xs={12} sm={6} md={3}>
            <Card
              elevation={2}
              sx={{
                borderRadius: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: `linear-gradient(135deg, ${getAttendanceColor(overallPercentage)}20, ${getAttendanceColor(overallPercentage)}05)`,
                border: `2px solid ${getAttendanceColor(overallPercentage)}`,
              }}
            >
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <School sx={{ fontSize: 48, color: getAttendanceColor(overallPercentage), mb: 2 }} />
                <Typography variant="h3" fontWeight="800" sx={{ mb: 1, color: 'text.primary' }}>
                  {overallPercentage.toFixed(1)}%
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  Overall Attendance
                </Typography>
                <Chip
                  label={getAttendanceStatus(overallPercentage).label}
                  color={getAttendanceStatus(overallPercentage).color}
                  size="small"
                  sx={{ mt: 1 }}
                />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2} sx={{ borderRadius: 3, height: '100%', bgcolor: '#e8f5e9', border: '2px solid #4caf50' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <CheckCircle sx={{ fontSize: 40, color: '#4caf50', mb: 2 }} />
                <Typography variant="h4" fontWeight="800" sx={{ color: '#4caf50', mb: 1 }}>
                  {attendance?.totalAttended || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                  Classes Attended
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2} sx={{ borderRadius: 3, height: '100%', bgcolor: '#ffebee', border: '2px solid #f44336' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Cancel sx={{ fontSize: 40, color: '#f44336', mb: 2 }} />
                <Typography variant="h4" fontWeight="800" sx={{ color: '#f44336', mb: 1 }}>
                  {attendance?.totalMissed || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                  Classes Missed
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2} sx={{ borderRadius: 3, height: '100%', bgcolor: '#e3f2fd', border: '2px solid #2196f3' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <CalendarToday sx={{ fontSize: 40, color: '#2196f3', mb: 2 }} />
                <Typography variant="h5" fontWeight="800" sx={{ color: '#2196f3', mb: 1 }}>
                  {attendance?.totalClasses || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight={600}>
                  Total Classes
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Attendance Alerts */}
        {overallPercentage < 75 && (
          <Alert severity="warning" sx={{ mb: 3, borderRadius: 2 }} icon={<WarningAmber />}>
            <Typography variant="body2" fontWeight={600}>
              Your attendance is below 75%. Please ensure regular attendance to meet the minimum requirement.
            </Typography>
          </Alert>
        )}

        {/* Tabs Section */}
        <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="attendance tabs"
            sx={{
              borderBottom: '1px solid #e0e0e0',
              backgroundColor: mode === 'dark' ? '#1e1e1e' : '#f5f5f5',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontSize: '0.95rem',
                fontWeight: 500,
                minHeight: 56,
              },
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
              },
            }}
          >
            <Tab
              label="Subject-wise Breakdown"
              icon={<BarChartIcon sx={{ mr: 1 }} />}
              iconPosition="start"
              id="attendance-tab-0"
            />
            <Tab
              label="Attendance History"
              icon={<CalendarToday sx={{ mr: 1 }} />}
              iconPosition="start"
              id="attendance-tab-1"
            />
            <Tab
              label="Statistics & Insights"
              icon={<TrendingUp sx={{ mr: 1 }} />}
              iconPosition="start"
              id="attendance-tab-2"
            />
          </Tabs>

          <Box sx={{ p: 3 }}>
            {/* Tab 1: Subject-wise Breakdown */}
            <TabPanel value={tabValue} index={0}>
              {!attendance?.subjects || attendance.subjects.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <School sx={{ fontSize: 64, color: mode === 'dark' ? '#555555' : '#bdbdbd', mb: 2 }} />
                  <Typography variant="body1" color="text.secondary">
                    No attendance data available
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {attendance.subjects.map((subject, index) => {
                    const percentage = ((subject.attended / subject.total) * 100).toFixed(1);
                    const status = getAttendanceStatus(percentage);
                    return (
                      <Grid item xs={12} md={6} key={index}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            borderRadius: 2,
                            bgcolor: mode === 'dark' ? '#242424' : '#fafafa',
                            border: mode === 'dark' ? '1px solid #333333' : '1px solid #eeeeee',
                            transition: 'all 0.2s',
                            '&:hover': {
                              bgcolor: mode === 'dark' ? '#2a2a2a' : '#f5f5f5',
                              borderColor: 'primary.main',
                              boxShadow: 2,
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              mb: 2,
                            }}
                          >
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="h6" fontWeight="700" color="text.primary">
                                {subject.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {subject.attended}/{subject.total} classes attended
                              </Typography>
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                              <Typography
                                variant="h5"
                                fontWeight="800"
                                sx={{
                                  color: getAttendanceColor(percentage),
                                  mb: 1,
                                }}
                              >
                                {percentage}%
                              </Typography>
                              <Chip label={status.label} color={status.color} size="small" />
                            </Box>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={parseFloat(percentage)}
                            sx={{
                              height: 10,
                              borderRadius: 5,
                              bgcolor: mode === 'dark' ? '#333333' : '#e0e0e0',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: getAttendanceColor(percentage),
                                borderRadius: 5,
                              },
                            }}
                          />
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </TabPanel>

            {/* Tab 2: Attendance History */}
            <TabPanel value={tabValue} index={1}>
              <TableContainer sx={{ borderRadius: 2 }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ bgcolor: mode === 'dark' ? '#2a2a2a' : '#f5f5f5' }}>
                      <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Time</TableCell>
                      <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {generateMockHistoryData().map((record, index) => (
                      <TableRow
                        key={index}
                        sx={{
                          '&:hover': {
                            bgcolor: mode === 'dark' ? '#2a2a2a' : '#f9f9f9',
                          },
                          borderBottom: '1px solid #e0e0e0',
                        }}
                      >
                        <TableCell>{record.date}</TableCell>
                        <TableCell>{record.subject}</TableCell>
                        <TableCell>{record.time}</TableCell>
                        <TableCell sx={{ textAlign: 'center' }}>
                          <Chip
                            label={record.status}
                            color={record.status === 'Present' ? 'success' : 'error'}
                            size="small"
                            icon={record.status === 'Present' ? <CheckCircle /> : <Cancel />}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </TabPanel>

            {/* Tab 3: Statistics & Insights */}
            <TabPanel value={tabValue} index={2}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 2,
                      bgcolor: mode === 'dark' ? '#242424' : '#fafafa',
                      border: mode === 'dark' ? '1px solid #333333' : '1px solid #eeeeee',
                    }}
                  >
                    <Typography variant="h6" fontWeight="700" sx={{ mb: 3, color: 'text.primary' }}>
                      Attendance Insights
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #e0e0e0' }}>
                        <Typography color="text.secondary">Average Attendance:</Typography>
                        <Typography fontWeight="700" color="primary.main">
                          {overallPercentage.toFixed(1)}%
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #e0e0e0' }}>
                        <Typography color="text.secondary">Attendance Trend:</Typography>
                        <Typography fontWeight="700" sx={{ color: '#4caf50' }}>
                          ↑ Stable
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #e0e0e0' }}>
                        <Typography color="text.secondary">Best Subject:</Typography>
                        <Typography fontWeight="700">
                          {attendance?.subjects?.reduce((max, s) => {
                            const maxPerc = ((max.attended / max.total) * 100).toFixed(1);
                            const sPerc = ((s.attended / s.total) * 100).toFixed(1);
                            return sPerc > maxPerc ? s : max;
                          })?.name || 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography color="text.secondary">Needs Improvement:</Typography>
                        <Typography fontWeight="700" sx={{ color: '#f44336' }}>
                          {attendance?.subjects?.reduce((min, s) => {
                            const minPerc = ((min.attended / min.total) * 100).toFixed(1);
                            const sPerc = ((s.attended / s.total) * 100).toFixed(1);
                            return sPerc < minPerc ? s : min;
                          })?.name || 'N/A'}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 2,
                      bgcolor: mode === 'dark' ? '#242424' : '#fafafa',
                      border: mode === 'dark' ? '1px solid #333333' : '1px solid #eeeeee',
                    }}
                  >
                    <Typography variant="h6" fontWeight="700" sx={{ mb: 3, color: 'text.primary' }}>
                      Recommendations
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Alert severity="info" sx={{ mb: 0 }}>
                        <Typography variant="body2">
                          Maintain consistent attendance to stay above 85% for excellent standing.
                        </Typography>
                      </Alert>
                      {overallPercentage < 85 && (
                        <Alert severity="warning" sx={{ mb: 0 }}>
                          <Typography variant="body2">
                            You need {Math.ceil((attendance?.totalClasses * 0.85 - attendance?.totalAttended) / 0.15)} more attended classes to reach 85%.
                          </Typography>
                        </Alert>
                      )}
                      <Alert severity="success">
                        <Typography variant="body2">
                          Regular attendance improves academic performance and overall engagement.
                        </Typography>
                      </Alert>
                    </Box>
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: 2,
                      bgcolor: mode === 'dark' ? '#242424' : '#fafafa',
                      border: mode === 'dark' ? '1px solid #333333' : '1px solid #eeeeee',
                    }}
                  >
                    <Typography variant="h6" fontWeight="700" sx={{ mb: 2, color: 'text.primary' }}>
                      Last Updated Information
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <CalendarToday sx={{ color: 'primary.main', fontSize: 24 }} />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Last Attendance Update
                        </Typography>
                        <Typography variant="h6" fontWeight="700" color="text.primary">
                          {attendance?.lastUpdated
                            ? new Date(attendance.lastUpdated).toLocaleDateString('en-IN', {
                                day: '2-digit',
                                month: 'long',
                                year: 'numeric',
                              })
                            : 'N/A'}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </TabPanel>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Attendance;
