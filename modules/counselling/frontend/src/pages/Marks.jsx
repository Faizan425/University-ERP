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
  Card,
  CardContent,
  CircularProgress,
  AppBar,
  Toolbar,
  Divider,
  IconButton,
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
  LinearProgress,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Assessment,
  TrendingUp,
  School,
  CalendarToday,
  EventNote,
  Brightness4,
  Brightness7,
  Event,
  BarChart as BarChartIcon,
  Info,
  TrendingDown,
  CheckCircle,
} from '@mui/icons-material';
import { useTheme as useCustomTheme } from '../contexts/ThemeContext';
import marksAPI from '../services/marksAPI';
import MarksTable from '../components/Marks/MarksTable';
import MarksSkeleton from '../components/Skeletons/MarksSkeleton';


function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`marks-tabpanel-${index}`}
      aria-labelledby={`marks-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const Marks = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { enqueueSnackbar } = useSnackbar();
  const { mode, toggleTheme } = useCustomTheme();

  const [marksData, setMarksData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  // Grade scale mapping
  const gradeScale = {
    'A+': { min: 90, max: 100, points: 4.0 },
    'A': { min: 85, max: 89, points: 4.0 },
    'B+': { min: 80, max: 84, points: 3.5 },
    'B': { min: 75, max: 79, points: 3.0 },
    'C+': { min: 70, max: 74, points: 2.5 },
    'C': { min: 65, max: 69, points: 2.0 },
    'D': { min: 55, max: 64, points: 1.0 },
    'F': { min: 0, max: 54, points: 0.0 },
  };

  // Generate mock marks data
  const generateMockMarksData = () => {
    const subjects = [
      {
        name: 'Mathematics',
        code: 'MA101',
        internal: 45,
        external: 78,
        total: 123,
        outOf: 150,
      },
      {
        name: 'Physics',
        code: 'PH102',
        internal: 42,
        external: 72,
        total: 114,
        outOf: 150,
      },
      {
        name: 'Chemistry',
        code: 'CH103',
        internal: 38,
        external: 68,
        total: 106,
        outOf: 150,
      },
      {
        name: 'Programming',
        code: 'CS104',
        internal: 48,
        external: 85,
        total: 133,
        outOf: 150,
      },
    ];

    // Calculate percentage and grade for each subject
    const subjectsWithGrades = subjects.map((subject) => {
      const percentage = (subject.total / subject.outOf) * 100;
      let grade = 'F';
      for (const [g, range] of Object.entries(gradeScale)) {
        if (percentage >= range.min && percentage <= range.max) {
          grade = g;
          break;
        }
      }
      return { ...subject, percentage: percentage.toFixed(2), grade };
    });

    // Calculate GPA (average of grade points)
    const totalGradePoints = subjectsWithGrades.reduce((sum, s) => {
      const gradePoints = gradeScale[s.grade].points;
      return sum + gradePoints;
    }, 0);
    const gpa = (totalGradePoints / subjectsWithGrades.length).toFixed(2);

    // CGPA (simulated - in real app would come from previous semesters)
    const cgpa = (parseFloat(gpa) * 0.95).toFixed(2);

    return {
      gpa,
      cgpa,
      semester: 1,
      subjects: subjectsWithGrades,
      totalSubjects: subjectsWithGrades.length,
      lastUpdated: new Date().toISOString(),
    };
  };

  useEffect(() => {
    if (user?.role === 'student') {
      fetchMarks();
    } else {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const fetchMarks = async () => {
    try {
      setLoading(true);
      // Use mock data instead of API call
      const mockData = generateMockMarksData();
      setMarksData(mockData);
    } catch (err) {
      console.error('Marks Error:', err);
      enqueueSnackbar(err.response?.data?.message || 'Failed to load marks data', {
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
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

  const getGradeChipColor = (grade) => {
    if (grade.includes('A')) return 'success';
    if (grade.includes('B')) return 'success';
    if (grade.includes('C')) return 'warning';
    if (grade.includes('D')) return 'warning';
    return 'error';
  };

  const getPercentageColor = (percentage) => {
    const percent = parseFloat(percentage);
    if (percent >= 85) return '#4caf50';
    if (percent >= 75) return '#ff9800';
    if (percent >= 60) return '#2196f3';
    return '#f44336';
  };

  if (loading) {
    return <MarksSkeleton />;
  }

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
            Academic Performance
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
                navigate('/attendance');
                setDrawerOpen(false);
              }}
            >
              <ListItemIcon>
                <School sx={{ color: '#4caf50' }} />
              </ListItemIcon>
              <ListItemText primary="View Attendance" />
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
          {/* GPA Card */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2} sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Assessment sx={{ fontSize: 40, color: '#2196f3', mb: 1.5 }} />
                <Typography variant="h4" fontWeight="800" sx={{ mb: 0.5, color: 'text.primary' }}>
                  {marksData?.gpa || '0.00'}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                  Current GPA
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Semester {marksData?.semester || 1}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* CGPA Card */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2} sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <TrendingUp sx={{ fontSize: 40, color: '#9c27b0', mb: 1.5 }} />
                <Typography variant="h4" fontWeight="800" sx={{ mb: 0.5, color: 'text.primary' }}>
                  {marksData?.cgpa || '0.00'}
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

          {/* Subjects Card */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2} sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <School sx={{ fontSize: 40, color: '#4caf50', mb: 1.5 }} />
                <Typography variant="h4" fontWeight="800" sx={{ mb: 0.5, color: 'text.primary' }}>
                  {marksData?.totalSubjects || 0}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mb: 0.5 }}>
                  Total Subjects
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Current Semester
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Last Updated Card */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2} sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <CalendarToday sx={{ fontSize: 40, color: '#ff9800', mb: 1.5 }} />
                <Typography variant="body2" color="text.secondary" fontWeight={600} sx={{ mb: 1 }}>
                  Last Updated
                </Typography>
                <Typography variant="body2" fontWeight="700" color="text.primary">
                  {marksData?.lastUpdated
                    ? new Date(marksData.lastUpdated).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                      })
                    : 'N/A'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs Section */}
        <Paper elevation={2} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            aria-label="marks tabs"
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
              label="Subject-wise Marks"
              icon={<BarChartIcon sx={{ mr: 1 }} />}
              iconPosition="start"
              id="marks-tab-0"
            />
            <Tab
              label="Performance Analysis"
              icon={<TrendingUp sx={{ mr: 1 }} />}
              iconPosition="start"
              id="marks-tab-1"
            />
            <Tab
              label="Grade Distribution"
              icon={<Assessment sx={{ mr: 1 }} />}
              iconPosition="start"
              id="marks-tab-2"
            />
          </Tabs>

          <Box sx={{ p: 3 }}>
            {/* Tab 1: Subject-wise Marks */}
            <TabPanel value={tabValue} index={0}>
              <Grid container spacing={2}>
                {marksData?.subjects && marksData.subjects.length > 0 ? (
                  marksData.subjects.map((subject, index) => (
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
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="h6" fontWeight="700" color="text.primary">
                              {subject.name}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {subject.code}
                            </Typography>
                          </Box>
                          <Chip
                            label={subject.grade}
                            color={getGradeChipColor(subject.grade)}
                            sx={{
                              fontWeight: 700,
                              fontSize: '1rem',
                              height: 32,
                              width: 40,
                              backgroundColor: getGradeColor(subject.grade),
                              color: '#fff',
                            }}
                          />
                        </Box>
                        <Divider sx={{ my: 2 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 2 }}>
                          <Box>
                            <Typography variant="body2" color="text.secondary" fontWeight={600}>
                              Internal
                            </Typography>
                            <Typography variant="h6" fontWeight="800" color="text.primary">
                              {subject.internal}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" color="text.secondary" fontWeight={600}>
                              External
                            </Typography>
                            <Typography variant="h6" fontWeight="800" color="text.primary">
                              {subject.external}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant="body2" color="text.secondary" fontWeight={600}>
                              Total
                            </Typography>
                            <Typography variant="h6" fontWeight="800" color="primary.main">
                              {subject.total}/{subject.outOf}
                            </Typography>
                          </Box>
                        </Box>
                        <Box>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="body2" color="text.secondary" fontWeight={600}>
                              Percentage
                            </Typography>
                            <Typography
                              variant="body2"
                              fontWeight="800"
                              sx={{ color: getPercentageColor(subject.percentage) }}
                            >
                              {subject.percentage}%
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={parseFloat(subject.percentage)}
                            sx={{
                              height: 10,
                              borderRadius: 5,
                              bgcolor: mode === 'dark' ? '#333333' : '#e0e0e0',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: getPercentageColor(subject.percentage),
                                borderRadius: 5,
                              },
                            }}
                          />
                        </Box>
                      </Paper>
                    </Grid>
                  ))
                ) : (
                  <Grid item xs={12}>
                    <Box sx={{ textAlign: 'center', py: 6 }}>
                      <School sx={{ fontSize: 64, color: mode === 'dark' ? '#555555' : '#bdbdbd', mb: 2 }} />
                      <Typography variant="body1" color="text.secondary">
                        No marks data available
                      </Typography>
                    </Box>
                  </Grid>
                )}
              </Grid>
            </TabPanel>

            {/* Tab 2: Performance Analysis */}
            <TabPanel value={tabValue} index={1}>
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
                      Performance Insights
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #e0e0e0' }}>
                        <Typography color="text.secondary">Average Score:</Typography>
                        <Typography fontWeight="700" color="primary.main">
                          {(
                            marksData?.subjects.reduce((sum, s) => sum + parseFloat(s.percentage), 0) /
                            marksData?.subjects.length
                          ).toFixed(2)}
                          %
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #e0e0e0' }}>
                        <Typography color="text.secondary">Highest Score:</Typography>
                        <Typography fontWeight="700" sx={{ color: '#4caf50' }}>
                          {marksData?.subjects.reduce((max, s) => (parseFloat(s.percentage) > parseFloat(max.percentage) ? s : max))
                            ?.name || 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', pb: 1.5, borderBottom: '1px solid #e0e0e0' }}>
                        <Typography color="text.secondary">Lowest Score:</Typography>
                        <Typography fontWeight="700" sx={{ color: '#f44336' }}>
                          {marksData?.subjects.reduce((min, s) => (parseFloat(s.percentage) < parseFloat(min.percentage) ? s : min))
                            ?.name || 'N/A'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography color="text.secondary">Current GPA:</Typography>
                        <Typography fontWeight="700" sx={{ color: '#2196f3', fontSize: '1.1rem' }}>
                          {marksData?.gpa}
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
                          Maintain consistent performance across all subjects for better GPA.
                        </Typography>
                      </Alert>
                      {parseFloat(marksData?.gpa) < 3.5 && (
                        <Alert severity="warning" sx={{ mb: 0 }}>
                          <Typography variant="body2">
                            Focus on improving your weaker subjects to boost your overall GPA.
                          </Typography>
                        </Alert>
                      )}
                      <Alert severity="success">
                        <Typography variant="body2">
                          Your effort in stronger subjects shows good potential. Keep it up!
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
                      Subject-wise Performance Trend
                    </Typography>
                    <Box>
                      {marksData?.subjects.map((subject, index) => (
                        <Box key={index} sx={{ mb: 2 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                            <Typography variant="body2" fontWeight={600}>
                              {subject.name}
                            </Typography>
                            <Typography variant="body2" fontWeight="700" sx={{ color: getPercentageColor(subject.percentage) }}>
                              {subject.percentage}%
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={parseFloat(subject.percentage)}
                            sx={{
                              height: 8,
                              borderRadius: 4,
                              bgcolor: mode === 'dark' ? '#333333' : '#e0e0e0',
                              '& .MuiLinearProgress-bar': {
                                bgcolor: getPercentageColor(subject.percentage),
                                borderRadius: 4,
                              },
                            }}
                          />
                        </Box>
                      ))}
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </TabPanel>

            {/* Tab 3: Grade Distribution */}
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
                      Grade Distribution
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {marksData?.subjects.map((subject, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography variant="body2" sx={{ minWidth: 120, fontWeight: 600 }}>
                            {subject.name}
                          </Typography>
                          <Chip
                            label={subject.grade}
                            sx={{
                              fontWeight: 700,
                              backgroundColor: getGradeColor(subject.grade),
                              color: '#fff',
                              width: 50,
                            }}
                          />
                          <Typography variant="body2" color="text.secondary">
                            {subject.percentage}%
                          </Typography>
                        </Box>
                      ))}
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
                      Grade Scale Reference
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {Object.entries(gradeScale).map(([grade, data]) => (
                        <Box key={grade} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" fontWeight={600}>
                            {grade}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {data.min} - {data.max}%
                          </Typography>
                          <Chip
                            label={`${data.points.toFixed(1)} pts`}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              backgroundColor: getGradeColor(grade),
                              color: '#fff',
                            }}
                          />
                        </Box>
                      ))}
                    </Box>
                  </Paper>
                </Grid>

                <Grid item xs={12}>
                  <TableContainer sx={{ borderRadius: 2 }}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: mode === 'dark' ? '#2a2a2a' : '#f5f5f5' }}>
                          <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                          <TableCell sx={{ fontWeight: 700 }}>Code</TableCell>
                          <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Internal</TableCell>
                          <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>External</TableCell>
                          <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Total</TableCell>
                          <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Percentage</TableCell>
                          <TableCell sx={{ fontWeight: 700, textAlign: 'center' }}>Grade</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {marksData?.subjects.map((subject, index) => (
                          <TableRow
                            key={index}
                            sx={{
                              '&:hover': {
                                bgcolor: mode === 'dark' ? '#2a2a2a' : '#f9f9f9',
                              },
                              borderBottom: '1px solid #e0e0e0',
                            }}
                          >
                            <TableCell>
                              <Typography fontWeight={600}>{subject.name}</Typography>
                            </TableCell>
                            <TableCell>{subject.code}</TableCell>
                            <TableCell sx={{ textAlign: 'center' }}>{subject.internal}</TableCell>
                            <TableCell sx={{ textAlign: 'center' }}>{subject.external}</TableCell>
                            <TableCell sx={{ textAlign: 'center', fontWeight: 700 }}>
                              {subject.total}/{subject.outOf}
                            </TableCell>
                            <TableCell sx={{ textAlign: 'center', fontWeight: 700, color: getPercentageColor(subject.percentage) }}>
                              {subject.percentage}%
                            </TableCell>
                            <TableCell sx={{ textAlign: 'center' }}>
                              <Chip
                                label={subject.grade}
                                color={getGradeChipColor(subject.grade)}
                                sx={{
                                  fontWeight: 700,
                                  backgroundColor: getGradeColor(subject.grade),
                                  color: '#fff',
                                }}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Grid>
              </Grid>
            </TabPanel>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Marks;
