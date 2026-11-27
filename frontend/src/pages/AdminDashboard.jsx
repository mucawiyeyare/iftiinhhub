import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import PageTitle from '../components/PageTitle';
import SubjectPicker from '../components/SubjectPicker';

const AdminDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [recentEnrollments, setRecentEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [messages, setMessages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [videoStats, setVideoStats] = useState({
    totalVideos: 0,
    coursesWithVideos: 0,
    averageVideosPerCourse: 0
  });
  const [toast, setToast] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // State for edit user modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [editUserData, setEditUserData] = useState({
    name: '',
    email: '',
    role: 'student',
    password: '',
    confirmPassword: ''
  });
  
  // State for search terms
  const [courseSearchTerm, setCourseSearchTerm] = useState('');
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [studentCourseSearchTerm, setStudentCourseSearchTerm] = useState('');
  
  // State for enrollment functionality
  const [enrollStudentId, setEnrollStudentId] = useState('');
  const [enrollCourseId, setEnrollCourseId] = useState('');
  const [enrollmentMessage, setEnrollmentMessage] = useState('');
  const [enrollStudentSearch, setEnrollStudentSearch] = useState('');
  
  // Video management state
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [selectedCourseForVideo, setSelectedCourseForVideo] = useState(null);
  const [videoData, setVideoData] = useState({
    title: '',
    url: '',
    duration: '',
    section: ''
  });
  const [addingVideo, setAddingVideo] = useState(false);
  
  // Section management state
  const [showSectionModal, setShowSectionModal] = useState(false);
  const [newSectionName, setNewSectionName] = useState('');
  const [addingSection, setAddingSection] = useState(false);
  const [showSectionsView, setShowSectionsView] = useState(false);
  const [selectedCourseForSections, setSelectedCourseForSections] = useState(null);
  const [editingSection, setEditingSection] = useState(null);
  const [editSectionName, setEditSectionName] = useState('');

  // Certificate management state
  const [certificates, setCertificates] = useState([]);
  const [loadingCertificates, setLoadingCertificates] = useState(false);
  const [certSearchTerm, setCertSearchTerm] = useState('');
  const [showIssueCertModal, setShowIssueCertModal] = useState(false);
  const [issuingCert, setIssuingCert] = useState(false);
  const [newCert, setNewCert] = useState({
    studentId: '',
    courseId: '',
    studentName: '',
    studentEmail: '',
    courseTitle: 'Full Stack Web Development',
    certificateId: '',
    grade: '',
    instructor: 'Abdirahman Mohamed Ibrahim',
    skills: 'HTML5, CSS3, Tailwind CSS, JavaScript ES6+, React.js, Node.js, Express, MongoDB',
    completionText: 'who has successfully completed the diploma requirements'
  });

  // Projects management state
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [projectData, setProjectData] = useState({
    name: '',
    link: '',
    githubLink: '',
    logo: '',
    image: '',
    description: '',
    technologies: ''
  });

  // Sidebar menu items
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
      </svg>
    ) },
    { id: 'courses', label: 'Courses', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ) },
    { id: 'projects', label: 'Projects', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ) },
    { id: 'students', label: 'Students', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ) },
    { id: 'users', label: 'Users', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0" />
      </svg>
    ) },
    { id: 'register', label: 'Register User', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ) },
    { id: 'profile', label: 'Profile', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ) },
    { id: 'messages', label: 'Messages', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h6m5 8l-4-4H7a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v12z" />
      </svg>
    ) },
    { id: 'registeredStudents', label: 'Registered Students', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
      </svg>
    ) },
    { id: 'certificates', label: 'Certificates', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ) },
    { id: 'notifications', label: 'Notifications', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
    ) },
  ];
  
  // Derived counts for sidebar badges
  const sidebarCounts = {
    courses: (courses || []).length,
    projects: (projects || []).length,
    students: (users || []).filter(u => u.role === 'student' && u.status !== 'pending').length,
    users: (users || []).length,
    messages: (messages || []).length,
    certificates: (certificates || []).length,
    registeredStudents: (users || []).filter(u => u.role === 'student' && u.status !== 'pending').length,
    notifications: (users || []).filter(u => u.status === 'pending').length,
  };

  // Suggestions for the free-text course/bootcamp title field: existing DB
  // courses, the two quick-preset tracks, and any titles already used on
  // past certificates — so the admin can type a new name or pick a past one.
  const courseTitleSuggestions = useMemo(() => {
    const names = new Set([
      'Full Stack Web Development',
      'Data Analysis (Excel & Power BI)',
      ...(courses || []).map(c => c.name).filter(Boolean),
      ...(certificates || []).map(c => c.courseTitle).filter(Boolean),
    ]);
    return Array.from(names);
  }, [courses, certificates]);

  const handleStudentSelect = (selectedStudentId) => {
    const selected = users.find(u => u._id === selectedStudentId);
    if (selected) {
      setNewCert(prev => ({
        ...prev,
        studentId: selectedStudentId,
        studentName: selected.name || selected.username || '',
        studentEmail: selected.email || ''
      }));
    }
  };

  const handleCourseSelect = (selectedCourseId) => {
    const selected = courses.find(c => c._id === selectedCourseId);
    if (selected) {
      setNewCert(prev => ({
        ...prev,
        courseId: selectedCourseId,
        courseTitle: selected.name || '',
        instructor: selected.instructor || prev.instructor
      }));
    }
  };

  const handleQuickPreset = (track) => {
    if (track === 'fullstack') {
      setNewCert(prev => ({
        ...prev,
        courseTitle: 'Full Stack Web Development',
        skills: 'HTML5, CSS3, Tailwind CSS, JavaScript ES6+, React.js, Node.js, Express, MongoDB',
        grade: '',
        instructor: 'Abdirahman Mohamed Ibrahim'
      }));
    } else if (track === 'data') {
      setNewCert(prev => ({
        ...prev,
        courseTitle: 'Data Analysis',
        skills: 'Excel, Power BI',
        grade: '',
        instructor: 'Abdirahman Mohamed Ibrahim'
      }));
    } else if (track === 'data-full') {
      setNewCert(prev => ({
        ...prev,
        courseTitle: 'Data Analysis',
        skills: 'Excel, Power BI, SQL, R, Python',
        grade: '',
        instructor: 'Abdirahman Mohamed Ibrahim'
      }));
    }
  };

  // Edit subjects of an already-issued certificate
  const [editSubjectsCert, setEditSubjectsCert] = useState(null);
  const [editSubjectsValue, setEditSubjectsValue] = useState('');
  const [savingSubjects, setSavingSubjects] = useState(false);

  const openEditSubjects = (cert) => {
    setEditSubjectsCert(cert);
    setEditSubjectsValue(Array.isArray(cert.skills) ? cert.skills.join(', ') : (cert.skills || ''));
  };

  const handleSaveSubjects = async () => {
    if (!editSubjectsCert) return;
    setSavingSubjects(true);
    try {
      const skills = editSubjectsValue.split(',').map(s => s.trim()).filter(Boolean);
      const res = await axios.put(`/certificates/${editSubjectsCert._id}`, { skills });
      const updated = res.data?.certificate;
      setCertificates(prev => (Array.isArray(prev) ? prev.map(c => (c._id === editSubjectsCert._id ? { ...c, ...(updated || { skills }) } : c)) : []));
      setEditSubjectsCert(null);
      setToast('Certificate subjects updated');
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      setToast(error.response?.data?.message || 'Failed to update subjects');
      setTimeout(() => setToast(''), 3000);
    } finally {
      setSavingSubjects(false);
    }
  };

  useEffect(() => {
    // Handle redirect toast from Register page
    const state = location.state;
    if (state && (state.toast || state.highlight)) {
      if (state.toast) {
        setToast(state.toast);
        setTimeout(() => setToast(''), 4000);
      }
      if (state.highlight === 'users') {
        setActiveTab('users');
      }
      // Clear location state
      navigate('.', { replace: true, state: {} });
    }

    fetchDashboardData();
    fetchMessages();
    fetchCertificates();
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProjects = async () => {
    setLoadingProjects(true);
    try {
      const res = await axios.get('/projects');
      const rawProjs = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      setProjects(rawProjs);
    } catch (error) {
      console.error('Failed to fetch projects:', error);
      setProjects([]);
    } finally {
      setLoadingProjects(false);
    }
  };

  const openProjectModal = (proj = null) => {
    if (proj) {
      setEditingProject(proj);
      setProjectData({
        name: proj.name || '',
        link: proj.link || '',
        githubLink: proj.githubLink || '',
        logo: proj.logo || '',
        image: proj.image || '',
        description: proj.description || '',
        technologies: Array.isArray(proj.technologies) ? proj.technologies.join(', ') : (proj.technologies || '')
      });
    } else {
      setEditingProject(null);
      setProjectData({
        name: '',
        link: '',
        githubLink: '',
        logo: '',
        image: '',
        description: '',
        technologies: ''
      });
    }
    setShowProjectModal(true);
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    if (!projectData.name || (!projectData.logo && !projectData.image)) {
      setToast('Project name and logo/image URL are required');
      setTimeout(() => setToast(''), 3000);
      return;
    }
    try {
      if (editingProject) {
        const res = await axios.put(`/projects/${editingProject._id}`, projectData);
        setProjects(prev => prev.map(p => p._id === editingProject._id ? res.data.data : p));
        setToast('Project updated successfully!');
      } else {
        const res = await axios.post('/projects', projectData);
        setProjects(prev => [res.data.data, ...prev]);
        setToast('Project created successfully!');
      }
      setShowProjectModal(false);
      setEditingProject(null);
      setProjectData({ name: '', link: '', githubLink: '', logo: '', image: '', description: '', technologies: '' });
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      setToast(error.response?.data?.message || 'Failed to save project');
      setTimeout(() => setToast(''), 3000);
    }
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await axios.delete(`/projects/${id}`);
      setProjects(prev => prev.filter(p => p._id !== id));
      setToast('Project deleted successfully');
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      setToast('Failed to delete project');
      setTimeout(() => setToast(''), 3000);
    }
  };

  const fetchCertificates = async () => {
    setLoadingCertificates(true);
    try {
      const res = await axios.get('/certificates');
      const rawCerts = Array.isArray(res.data) ? res.data : (res.data?.certificates || []);
      setCertificates(rawCerts);
    } catch (error) {
      console.error('Failed to fetch certificates:', error);
      setCertificates([]);
    } finally {
      setLoadingCertificates(false);
    }
  };

  const handleIssueCertificate = async (e) => {
    e.preventDefault();
    if (!newCert.studentName.trim() || !newCert.courseTitle.trim()) {
      setToast('Student Name and Course Title are required');
      setTimeout(() => setToast(''), 3000);
      return;
    }
    setIssuingCert(true);
    try {
      const endpoint = newCert.studentId ? '/certificates/assign-complete' : '/certificates';
      const res = await axios.post(endpoint, newCert);
      if (res.data && res.data.certificate) {
        setCertificates(prev => [res.data.certificate, ...(Array.isArray(prev) ? prev : [])]);
      } else {
        await fetchCertificates();
      }
      setShowIssueCertModal(false);
      setNewCert({
        studentId: '',
        courseId: '',
        studentName: '',
        studentEmail: '',
        courseTitle: 'Full Stack Web Development',
        certificateId: '',
        grade: '',
        instructor: 'Abdirahman Mohamed Ibrahim',
        skills: 'HTML5, CSS3, Tailwind CSS, JavaScript ES6+, React.js, Node.js, Express, MongoDB',
        completionText: 'who has successfully completed the diploma requirements'
      });
      setToast(res.data.message || 'Certificate issued and student marked as completed!');
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      setToast(error.response?.data?.message || 'Failed to issue certificate');
      setTimeout(() => setToast(''), 3000);
    } finally {
      setIssuingCert(false);
    }
  };

  const handleDeleteCertificate = async (id) => {
    if (!window.confirm('Are you sure you want to delete this certificate?')) return;
    try {
      await axios.delete(`/certificates/${id}`);
      setCertificates(prev => (Array.isArray(prev) ? prev.filter(c => c._id !== id) : []));
      setToast('Certificate deleted successfully');
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      setToast('Failed to delete certificate');
      setTimeout(() => setToast(''), 3000);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await axios.get('/messages');
      const rawMsgs = Array.isArray(res.data) ? res.data : (res.data?.messages || []);
      setMessages(rawMsgs);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
      setMessages([]);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get('/categories');
      const rawCats = Array.isArray(res.data) ? res.data : (res.data?.categories || []);
      setCategories(rawCats);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      setCategories([]);
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const res = await axios.post('/categories', { name: newCategoryName.trim().toLowerCase() });
      setCategories(prev => [...(Array.isArray(prev) ? prev : []), res.data]);
      setNewCategoryName('');
      setToast('Category added successfully');
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      setToast(error.response?.data?.message || 'Failed to add category');
      setTimeout(() => setToast(''), 3000);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await axios.delete(`/categories/${id}`);
      setCategories(prev => (Array.isArray(prev) ? prev.filter(c => c._id !== id) : []));
      setToast('Category deleted successfully');
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      setToast('Failed to delete category');
      setTimeout(() => setToast(''), 3000);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const [statsRes, coursesRes, usersRes, enrollmentsRes] = await Promise.all([
        axios.get('/dashboard/stats'),
        axios.get('/courses'),
        axios.get('/users'),
        axios.get('/dashboard/recent-enrollments')
      ]);
      
      setStats(statsRes.data || null);
      
      const rawCourses = Array.isArray(coursesRes.data) ? coursesRes.data : (coursesRes.data?.courses || []);
      const rawUsers = Array.isArray(usersRes.data) ? usersRes.data : (usersRes.data?.users || []);
      const rawEnrollments = Array.isArray(enrollmentsRes.data) ? enrollmentsRes.data : (enrollmentsRes.data?.enrollments || []);
      
      setCourses(rawCourses);
      setUsers(rawUsers);
      setRecentEnrollments(rawEnrollments);
      
      // Calculate video statistics
      calculateVideoStats(rawCourses);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      setError('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateVideoStats = (coursesData) => {
    let totalVideos = 0;
    let coursesWithVideos = 0;
    
    coursesData.forEach(course => {
      const courseVideos = course.videos?.length || 0;
      const legacyVideos = (course.video1 ? 1 : 0) + (course.video2 ? 1 : 0);
      const totalCourseVideos = courseVideos + legacyVideos;
      
      totalVideos += totalCourseVideos;
      if (totalCourseVideos > 0) {
        coursesWithVideos++;
      }
    });
    
    setVideoStats({
      totalVideos,
      coursesWithVideos,
      averageVideosPerCourse: coursesWithVideos > 0 ? Math.round(totalVideos / coursesWithVideos * 10) / 10 : 0
    });
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      try {
        await axios.delete(`/courses/${courseId}`);
        setCourses(prev => (Array.isArray(prev) ? prev.filter(course => course._id !== courseId) : []));
      } catch (error) {
        alert('Failed to delete course');
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`/users/${userId}`);
        setUsers(prev => (Array.isArray(prev) ? prev.filter(user => user._id !== userId) : []));
      } catch (error) {
        alert('Failed to delete user');
      }
    }
  };

  // Function to open edit modal with user data
  const handleEditUser = (user) => {
    setCurrentUser(user);
    setEditUserData({
      name: user.name,
      email: user.email,
      role: user.role,
      password: '',
      confirmPassword: ''
    });
    setShowPasswordFields(false);
    setIsEditModalOpen(true);
  };

  // Function to handle input changes in edit form
  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditUserData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Function to handle user update
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    
    // Validate password if password fields are shown
    if (showPasswordFields) {
      if (!editUserData.password) {
        alert('Please enter a new password');
        return;
      }
      
      if (editUserData.password !== editUserData.confirmPassword) {
        alert('Passwords do not match');
        return;
      }
      
      if (editUserData.password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
      }
    }
    
    try {
      // Prepare data to send (only include password if it's provided)
      const updateData = {
        name: editUserData.name,
        email: editUserData.email,
        role: editUserData.role
      };
      
      // Only include password if password fields are shown and password is provided
      if (showPasswordFields && editUserData.password.trim()) {
        updateData.password = editUserData.password;
      }
      
      const res = await axios.put(`/users/${currentUser._id}`, updateData);
      const updatedItem = res.data?.user || res.data;
      setUsers(prev => (Array.isArray(prev) ? prev.map(user => user._id === currentUser._id ? updatedItem : user) : []));
      setIsEditModalOpen(false);
      setToast('User updated successfully');
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      console.error('Update error:', error);
      alert(error.response?.data?.message || 'Failed to update user');
    }
  };
  
  // Function to handle approving or declining user registration
  const handleUpdateUserStatus = async (userId, targetStatus) => {
    if (!window.confirm(`Are you sure you want to ${targetStatus} this user?`)) return;
    try {
      const res = await axios.put(`/users/${userId}/status`, { status: targetStatus });
      setUsers(prev => (Array.isArray(prev) ? prev.map(u => u._id === userId ? { ...u, status: targetStatus } : u) : []));
      setToast(`User ${targetStatus} successfully!`);
      setTimeout(() => setToast(''), 3000);
    } catch (error) {
      console.error('Update status error:', error);
      alert(error.response?.data?.message || 'Failed to update user status');
    }
  };
  
  // Function to handle student enrollment
  const handleEnrollStudent = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/enrollments/admin', {
        studentId: enrollStudentId,
        courseId: enrollCourseId
      });
      setEnrollmentMessage('Student successfully enrolled in course');
      setTimeout(() => setEnrollmentMessage(''), 3000);
      // Reset form
      setEnrollStudentId('');
      setEnrollCourseId('');
    } catch (error) {
      setEnrollmentMessage('Failed to enroll student: ' + (error.response?.data?.message || error.message));
      setTimeout(() => setEnrollmentMessage(''), 3000);
    }
  };

  // Video management functions
  const openVideoModal = (course) => {
    setSelectedCourseForVideo(course);
    setShowVideoModal(true);
    setVideoData({
      title: '',
      url: '',
      duration: '',
      section: course.sections && course.sections.length > 0 ? course.sections[0].id : ''
    });
  };

  // Section management functions
  const openSectionModal = (course) => {
    setSelectedCourseForVideo(course);
    setShowSectionModal(true);
    setNewSectionName('');
  };

  const handleAddSection = async (e) => {
    e.preventDefault();
    if (!newSectionName.trim()) {
      setToast('Please enter a section name');
      setTimeout(() => setToast(''), 3000);
      return;
    }

    try {
      setAddingSection(true);
      const sectionId = newSectionName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      const newSection = {
        id: sectionId,
        title: newSectionName.trim()
      };

      const courseResponse = await axios.get(`/courses/${selectedCourseForVideo._id}`);
      const currentCourse = courseResponse.data;
      const updatedSections = [...(currentCourse.sections || []), newSection];

      await axios.put(`/courses/${selectedCourseForVideo._id}`, {
        ...currentCourse,
        sections: updatedSections
      });

      setToast(`Section "${newSectionName}" added successfully`);
      setTimeout(() => setToast(''), 3000);
      setShowSectionModal(false);
      fetchDashboardData();
    } catch (error) {
      setToast('Failed to add section: ' + (error.response?.data?.message || error.message));
      setTimeout(() => setToast(''), 3000);
    } finally {
      setAddingSection(false);
    }
  };

  // Section view and management functions
  const openSectionsView = (course) => {
    setSelectedCourseForSections(course);
    setShowSectionsView(true);
  };

  const handleEditSection = (section) => {
    setEditingSection(section);
    setEditSectionName(section.title);
  };

  const handleUpdateSection = async (e) => {
    e.preventDefault();
    if (!editSectionName.trim()) {
      setToast('Please enter a section name');
      setTimeout(() => setToast(''), 3000);
      return;
    }

    try {
      const courseResponse = await axios.get(`/courses/${selectedCourseForSections._id}`);
      const currentCourse = courseResponse.data;
      const updatedSections = currentCourse.sections.map(section => 
        section.id === editingSection.id 
          ? { ...section, title: editSectionName.trim() }
          : section
      );

      await axios.put(`/courses/${selectedCourseForSections._id}`, {
        ...currentCourse,
        sections: updatedSections
      });

      setToast(`Section updated successfully`);
      setTimeout(() => setToast(''), 3000);
      setEditingSection(null);
      setEditSectionName('');
      fetchDashboardData();
      
      // Update the selected course data
      setSelectedCourseForSections({
        ...selectedCourseForSections,
        sections: updatedSections
      });
    } catch (error) {
      setToast('Failed to update section: ' + (error.response?.data?.message || error.message));
      setTimeout(() => setToast(''), 3000);
    }
  };

  const handleDeleteSection = async (sectionId) => {
    if (!window.confirm('Are you sure you want to delete this section? This action cannot be undone.')) {
      return;
    }

    try {
      const courseResponse = await axios.get(`/courses/${selectedCourseForSections._id}`);
      const currentCourse = courseResponse.data;
      const updatedSections = currentCourse.sections.filter(section => section.id !== sectionId);

      await axios.put(`/courses/${selectedCourseForSections._id}`, {
        ...currentCourse,
        sections: updatedSections
      });

      setToast(`Section deleted successfully`);
      setTimeout(() => setToast(''), 3000);
      fetchDashboardData();
      
      // Update the selected course data
      setSelectedCourseForSections({
        ...selectedCourseForSections,
        sections: updatedSections
      });
    } catch (error) {
      setToast('Failed to delete section: ' + (error.response?.data?.message || error.message));
      setTimeout(() => setToast(''), 3000);
    }
  };

  const handleVideoInputChange = (e) => {
    const { name, value } = e.target;
    setVideoData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDeleteVideo = async (courseId, videoId) => {
    if (!window.confirm('Are you sure you want to delete this video? This action cannot be undone.')) {
      return;
    }

    try {
      await axios.delete(`/courses/${courseId}/videos/${videoId}`);
      setToast('Video deleted successfully');
      setTimeout(() => setToast(''), 3000);
      
      // Update local state without fetching the whole dashboard again
      const courseIndex = courses.findIndex(c => c._id === courseId);
      if (courseIndex !== -1) {
        const updatedCourses = [...courses];
        updatedCourses[courseIndex] = {
          ...updatedCourses[courseIndex],
          videos: updatedCourses[courseIndex].videos.filter(v => v._id !== videoId)
        };
        setCourses(updatedCourses);
        calculateVideoStats(updatedCourses);
      } else {
        fetchDashboardData();
      }
    } catch (error) {
      setToast('Failed to delete video: ' + (error.response?.data?.message || error.message));
      setTimeout(() => setToast(''), 3000);
    }
  };

  const handleAddVideo = async (e) => {
    e.preventDefault();
    if (!videoData.title || !videoData.url || !videoData.section) {
      setToast('Please fill in title, URL, and select a section.');
      setTimeout(() => setToast(''), 3000);
      return;
    }

    try {
      setAddingVideo(true);
      const videoToAdd = { ...videoData };

      // Fetch the latest course data, add the new video, and update the course.
      const courseResponse = await axios.get(`/courses/${selectedCourseForVideo._id}`);
      const currentCourse = courseResponse.data;
      const updatedVideos = [...(currentCourse.videos || []), videoToAdd];

      await axios.put(`/courses/${selectedCourseForVideo._id}`, {
        ...currentCourse,
        videos: updatedVideos
      });

      setToast(`Video "${videoData.title}" added successfully to ${selectedCourseForVideo.name}`);
      setTimeout(() => setToast(''), 3000);
      setShowVideoModal(false);
      fetchDashboardData(); // Refresh data
    } catch (error) {
      setToast('Failed to add video: ' + (error.response?.data?.message || error.message));
      setTimeout(() => setToast(''), 3000);
    } finally {
      setAddingVideo(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <PageTitle title="Admin Dashboard - IFTIINHUB" />
      {toast && (
        <div className="fixed top-4 right-4 z-50">
          <div className="bg-green-600 text-white px-4 py-3 rounded shadow-lg">
            {toast}
          </div>
        </div>
      )}
      

      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-amber-500 shadow-sm h-14 flex items-center px-4">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="mr-3 p-1.5 rounded-lg border border-slate-200 bg-white"
        >
          <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-base font-bold text-amber-800 truncate">IftiinHub Admin</h1>
      </div>


      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-slate-950/60 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Professional Sidebar */}
      <aside className={`w-64 bg-white shadow-xl h-screen fixed left-0 top-0 z-40 flex flex-col transform transition-transform duration-300 ease-in-out border-r border-slate-200 ${
        isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        {/* Brand Header */}
        <div className="flex-shrink-0 px-4 py-4 border-b-2 border-amber-500 bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 text-slate-950">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <Link
                to="/"
                className="flex items-center p-1.5 text-slate-900 hover:bg-white/30 rounded-xl transition duration-200"
                onClick={() => setIsMobileMenuOpen(false)}
                title="Back to Homepage"
              >
                <svg className="w-5 h-5 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <div>
                <h2 className="text-base font-black tracking-wide text-slate-950">IFTIINHUB ADMIN</h2>
                <p className="text-[10px] font-bold text-slate-900/80 uppercase tracking-wider">Management Console</p>
              </div>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-1 rounded-lg hover:bg-white/20 text-slate-950 font-bold"
            >
              <svg className="w-5 h-5 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        
        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
          <div className="space-y-1">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left rounded-xl transition-all duration-200 group ${
                  activeTab === item.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'text-slate-700 hover:bg-amber-50 hover:text-amber-900 font-semibold'
                }`}
              >
                <span className="flex items-center space-x-2.5">
                  <span className={`w-5 h-5 ${
                    activeTab === item.id ? 'text-slate-950' : 'text-slate-400 group-hover:text-amber-700'
                  }`}>
                    {item.icon}
                  </span>
                  <span className="text-sm">{item.label}</span>
                </span>
                {sidebarCounts[item.id] !== undefined && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    activeTab === item.id 
                      ? 'bg-slate-950 text-white' 
                      : 'bg-amber-100 text-amber-900 group-hover:bg-amber-200'
                  }`}>
                    {sidebarCounts[item.id]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 lg:ml-64 ml-0 overflow-x-hidden">
        <div className="p-3 sm:p-5 lg:p-6 pt-16 lg:pt-5 max-w-[1440px] mx-auto">
            {/* Overview Section */}
            {activeTab === 'overview' && stats && (
              <div>
                {/* Header */}
                <div className="mb-6 sm:mb-8">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard Overview</h1>
                      <p className="mt-1 text-sm sm:text-base text-gray-600">Welcome back, {user?.name}!</p>
                    </div>
                    <Link
                      to="/courses"
                      className="self-start sm:self-auto bg-amber-500 hover:bg-amber-400 text-slate-950 px-4 py-2 rounded-xl transition duration-200 font-bold text-sm shadow-sm"
                    >
                      View All Courses
                    </Link>
                  </div>
                </div>
                
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6">
                  <div className="flex items-center">
                    <div className="bg-blue-100 rounded-xl p-3">
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    
                    <div className="ml-4">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Users</p>
                      <p className="text-2xl font-black text-slate-900">{stats.totalUsers}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6">
                  <div className="flex items-center">
                    <div className="bg-emerald-100 rounded-xl p-3">
                      <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    
                    <div className="ml-4">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Students</p>
                      <p className="text-2xl font-black text-slate-900">{stats.totalStudents}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6">
                  <div className="flex items-center">
                    <div className="bg-amber-100 rounded-xl p-3">
                      <svg className="w-6 h-6 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Courses</p>
                      <p className="text-2xl font-black text-slate-900">{stats.totalCourses}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6">
                  <div className="flex items-center">
                    <div className="bg-orange-100 rounded-xl p-3">
                      <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Enrollments</p>
                      <p className="text-2xl font-black text-slate-900">{stats.totalEnrollments}</p>
                    </div>
                  </div>
                </div>
                </div>
              </div>
            )}

            {/* Content card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 mb-6">
              {/* Mobile tabs nav */}
              <div className="border-b border-slate-200 lg:hidden">
                <nav className="-mb-px flex space-x-4 px-4 overflow-x-auto">
                  {menuItems.map(item => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`py-3 px-2 whitespace-nowrap border-b-2 text-sm font-bold ${
                        activeTab === item.id ? 'border-amber-500 text-amber-800' : 'border-transparent text-slate-600'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-4 sm:p-5">
            {activeTab === 'messages' && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-slate-900">Contact Messages</h2>
                  <div className="space-x-2">
                    <button
                      onClick={fetchMessages}
                      className="px-4 py-2 bg-amber-500 text-slate-950 font-bold rounded-xl hover:bg-amber-400 shadow-sm"
                    >
                      Refresh
                    </button>
                  </div>
                </div>

                {messages.length === 0 ? (
                  <div className="text-slate-500">No messages found.</div>
                ) : (
                  <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto shadow-sm rounded-xl border border-slate-200">
                      <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Phone</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Message</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Time</th>
                            <th className="px-6 py-3 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                          {messages.map((m) => (
                            <tr key={m._id} className={m.read ? 'bg-white' : 'bg-amber-50/50'}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-semibold">{m.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-amber-800 font-medium">{m.email}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-800">{m.whatsapp || 'N/A'}</td>
                              <td className="px-6 py-4 text-sm text-slate-700 max-w-lg truncate">{m.message}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-700">{m.type === 'enrollment_request' ? <span className="text-amber-800 font-bold text-xs border border-amber-200 bg-amber-50 px-2 py-1 rounded-full">Enrollment</span> : <span className="text-slate-600 font-semibold text-xs border border-slate-200 bg-slate-50 px-2 py-1 rounded-full">General</span>}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{new Date(m.createdAt).toLocaleString()}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                                {!m.read && (
                                  <button
                                    onClick={async () => {
                                      try {
                                        await axios.patch(`/messages/${m._id}/read`);
                                        setMessages(messages.map(msg => msg._id === m._id ? { ...msg, read: true } : msg));
                                      } catch (error) {
                                        setToast('Failed to mark message as read');
                                        setTimeout(() => setToast(''), 3000);
                                      }
                                    }}
                                    className="text-amber-700 hover:text-amber-900 font-bold"
                                  >
                                    Mark Read
                                  </button>
                                )}
                                <button
                                  onClick={async () => {
                                    if (window.confirm('Are you sure you want to delete this message?')) {
                                      try {
                                        await axios.delete(`/messages/${m._id}`);
                                        setMessages(messages.filter(msg => msg._id !== m._id));
                                        setToast('Message deleted successfully');
                                        setTimeout(() => setToast(''), 3000);
                                      } catch (error) {
                                        setToast('Failed to delete message');
                                        setTimeout(() => setToast(''), 3000);
                                      }
                                    }
                                  }}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Courses Tab */}
            {activeTab === 'courses' && (
              <div>
                <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">Course Management</h2>
                    <p className="text-sm text-slate-500 mt-0.5">{courses.length} course{courses.length === 1 ? '' : 's'} in the academy</p>
                  </div>
                  <Link
                    to="/courses/new"
                    className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-md transition-colors"
                  >
                    + Add New Course
                  </Link>
                </div>
                {/* Search Bar for Courses */}
                <div className="mb-6">
                  <input
                    type="text"
                    placeholder="Search courses by name or instructor..."
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                    value={courseSearchTerm}
                    onChange={(e) => setCourseSearchTerm(e.target.value)}
                  />
                </div>

                {/* Course Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {courses
                    .filter(course =>
                      course.name.toLowerCase().includes(courseSearchTerm.toLowerCase()) ||
                      course.instructor.toLowerCase().includes(courseSearchTerm.toLowerCase())
                    )
                    .map(course => (
                      <div
                        key={course._id}
                        className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow duration-300 overflow-hidden flex flex-col"
                      >
                        {/* Cover Image */}
                        <div className="h-36 bg-slate-900 relative overflow-hidden shrink-0">
                          {course.imageUrl ? (
                            <img
                              src={course.imageUrl}
                              alt={course.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-600 text-3xl">📚</div>
                          )}
                          <span className="absolute top-2.5 right-2.5 bg-amber-500 text-slate-950 text-[11px] font-black px-2.5 py-0.5 rounded-full shadow">
                            ${course.price ?? 0}
                          </span>
                        </div>

                        {/* Body */}
                        <div className="p-4 flex-1 flex flex-col">
                          <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 mb-1">
                            {course.name}
                          </h3>
                          <p className="text-xs text-slate-500 mb-4">
                            👤 {course.instructor}{course.duration ? ` · ⏱️ ${course.duration}` : ''}
                          </p>

                          {/* Primary actions */}
                          <div className="mt-auto grid grid-cols-2 gap-2 mb-2">
                            <Link
                              to={`/courses/${course._id}/edit`}
                              className="text-center text-xs font-bold px-3 py-2 rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                            >
                              ✏️ Edit
                            </Link>
                            <Link
                              to={`/courses/${course._id}/learn`}
                              className="text-center text-xs font-bold px-3 py-2 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
                            >
                              ▶ Manage
                            </Link>
                          </div>

                          {/* Secondary actions */}
                          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100">
                            <button
                              onClick={() => openVideoModal(course)}
                              className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-colors cursor-pointer"
                            >
                              + Video
                            </button>
                            <button
                              onClick={() => openSectionModal(course)}
                              className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors cursor-pointer"
                            >
                              + Section
                            </button>
                            <button
                              onClick={() => openSectionsView(course)}
                              className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-colors cursor-pointer"
                            >
                              Sections
                            </button>
                            <button
                              onClick={() => handleDeleteCourse(course._id)}
                              className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors cursor-pointer ml-auto"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>

                {courses.length === 0 && (
                  <div className="text-center py-16 text-slate-400 text-sm">
                    No courses yet. Click "Add New Course" to create one.
                  </div>
                )}
              </div>
            )}

            {/* Students Tab */}
            {activeTab === 'students' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Student Management</h2>
                {/* Search Bar for Students */}
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="Search students..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={studentSearchTerm}
                    onChange={(e) => setStudentSearchTerm(e.target.value)}
                  />
                </div>
                <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Student
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Joined
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users
                        .filter(user => user.role === 'student' && user.status !== 'pending')
                        .filter(student =>
                          student.name.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
                          student.email.toLowerCase().includes(studentSearchTerm.toLowerCase())
                        )
                        .map(student => (
                          <tr key={student._id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{student.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {student.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(student.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                              <button
                                onClick={() => {
                                  handleStudentSelect(student._id);
                                  setActiveTab('certificates');
                                  setShowIssueCertModal(true);
                                }}
                                className="text-amber-700 hover:text-amber-900 font-bold bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200"
                              >
                                📜 Issue Cert
                              </button>
                              <button
                                onClick={() => handleEditUser(student)}
                                className="text-blue-600 hover:text-blue-900 font-medium"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteUser(student._id)}
                                className="text-red-600 hover:text-red-900 font-medium"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Registered Students Tab */}
            {activeTab === 'registeredStudents' && (() => {
              const regStudents = users.filter(u => u.role === 'student' && u.status !== 'pending');
              const filtered = regStudents.filter(s =>
                s.name?.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
                s.email?.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
                (s.phone || '').toLowerCase().includes(studentSearchTerm.toLowerCase())
              );
              const recentCount = regStudents.filter(s => {
                const d = new Date(s.createdAt);
                const ago = Date.now() - d.getTime();
                return ago < 7 * 24 * 60 * 60 * 1000;
              }).length;

              return (
                <div>
                  {/* Header */}
                  <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                      <div>
                        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1e1b4b', margin: '0 0 4px' }}>Registered Students</h2>
                        <p style={{ color: '#6b7280', fontSize: '0.875rem', margin: 0 }}>All students who registered through the public form</p>
                      </div>
                      <a
                        href="/student-register"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          background: 'linear-gradient(135deg,#7c3aed,#9333ea)',
                          color: '#fff',
                          padding: '9px 18px',
                          borderRadius: '10px',
                          textDecoration: 'none',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          boxShadow: '0 3px 10px rgba(124,58,237,0.25)',
                        }}
                      >
                        🔗 View Registration Page
                      </a>
                    </div>
                  </div>

                  {/* Stats row */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '16px', marginBottom: '24px' }}>
                    {[
                      { label: 'Total Students', value: regStudents.length, color: '#7c3aed', bg: '#f5f3ff', icon: '🎓' },
                      { label: 'Joined This Week', value: recentCount, color: '#059669', bg: '#ecfdf5', icon: '🆕' },
                      { label: 'Showing Now', value: filtered.length, color: '#2563eb', bg: '#eff6ff', icon: '👁️' },
                    ].map(s => (
                      <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.color}22`, borderRadius: '12px', padding: '16px 20px' }}>
                        <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{s.icon}</div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 500 }}>{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Search */}
                  <div style={{ position: 'relative', marginBottom: '20px' }}>
                    <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '1rem', pointerEvents: 'none' }}>🔍</span>
                    <input
                      type="text"
                      placeholder="Search by name, email or phone…"
                      value={studentSearchTerm}
                      onChange={e => setStudentSearchTerm(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '11px 14px 11px 42px',
                        border: '1.5px solid #e5e7eb',
                        borderRadius: '10px',
                        fontSize: '0.9rem',
                        outline: 'none',
                        boxSizing: 'border-box',
                        background: '#fafafa',
                      }}
                    />
                  </div>

                  {/* Student Cards */}
                  {filtered.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9ca3af' }}>
                      <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🎓</div>
                      <p style={{ fontWeight: 600, fontSize: '1rem' }}>
                        {studentSearchTerm ? 'No students match your search.' : 'No students registered yet.'}
                      </p>
                      {!studentSearchTerm && (
                        <p style={{ fontSize: '0.875rem', marginTop: '6px' }}>
                          Share the <a href="/student-register" target="_blank" rel="noopener noreferrer" style={{ color: '#7c3aed', fontWeight: 600 }}>registration link</a> with students.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
                      {filtered.map((student, idx) => {
                        const initials = student.name
                          ? student.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
                          : student.email[0].toUpperCase();
                        const colors = ['#7c3aed','#0284c7','#059669','#dc2626','#d97706','#db2777'];
                        const color = colors[idx % colors.length];
                        const joinDate = new Date(student.createdAt);
                        const daysAgo = Math.floor((Date.now() - joinDate.getTime()) / (1000 * 60 * 60 * 24));
                        const isNew = daysAgo <= 7;

                        return (
                          <div key={student._id} style={{
                            background: '#fff',
                            border: '1.5px solid #f3f4f6',
                            borderRadius: '16px',
                            padding: '20px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                            transition: 'box-shadow 0.2s, border-color 0.2s',
                            position: 'relative',
                          }}>
                            {isNew && (
                              <span style={{
                                position: 'absolute', top: '14px', right: '14px',
                                background: '#dcfce7', color: '#16a34a',
                                fontSize: '0.7rem', fontWeight: 700,
                                padding: '2px 8px', borderRadius: '999px',
                                border: '1px solid #bbf7d0',
                              }}>NEW</span>
                            )}

                            {/* Avatar + Name */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
                              <div style={{
                                width: '48px', height: '48px', borderRadius: '50%',
                                background: `linear-gradient(135deg, ${color}, ${color}cc)`,
                                color: '#fff', fontSize: '1.1rem', fontWeight: 700,
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                              }}>{initials}</div>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ fontWeight: 700, color: '#111827', fontSize: '0.95rem', lineHeight: 1.2,
                                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                  {student.name}
                                </div>
                                <div style={{ fontSize: '0.78rem', color: '#7c3aed', fontWeight: 500, marginTop: '2px' }}>Student</div>
                              </div>
                            </div>

                            {/* Details */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#374151' }}>
                                <span>✉️</span>
                                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{student.email}</span>
                              </div>
                              {student.phone && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#374151' }}>
                                  <span>📱</span>
                                  <span>{student.phone}</span>
                                </div>
                              )}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: '#6b7280' }}>
                                <span>📅</span>
                                <span>
                                  {joinDate.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                  <span style={{ marginLeft: '6px', color: '#9ca3af' }}>({daysAgo === 0 ? 'today' : `${daysAgo}d ago`})</span>
                                </span>
                              </div>
                            </div>

                            {/* Actions */}
                            <div style={{ display: 'flex', gap: '6px', borderTop: '1px solid #f3f4f6', paddingTop: '14px' }}>
                              <button
                                onClick={() => {
                                  handleStudentSelect(student._id);
                                  setActiveTab('certificates');
                                  setShowIssueCertModal(true);
                                }}
                                style={{
                                  flex: 1.2, padding: '8px 4px', borderRadius: '8px',
                                  border: '1.5px solid #fde68a', background: '#fef3c7',
                                  color: '#92400e', fontSize: '0.78rem', fontWeight: 700,
                                  cursor: 'pointer', transition: 'all 0.2s',
                                }}
                              >
                                📜 Issue Cert
                              </button>
                              <button
                                onClick={() => handleEditUser(student)}
                                style={{
                                  flex: 1, padding: '8px', borderRadius: '8px',
                                  border: '1.5px solid #e5e7eb', background: '#fff',
                                  color: '#374151', fontSize: '0.78rem', fontWeight: 600,
                                  cursor: 'pointer', transition: 'all 0.2s',
                                }}
                              >
                                ✏️ Edit
                              </button>
                              <button
                                onClick={() => handleDeleteUser(student._id)}
                                style={{
                                  flex: 1, padding: '8px', borderRadius: '8px',
                                  border: '1.5px solid #fecaca', background: '#fef2f2',
                                  color: '#dc2626', fontSize: '0.78rem', fontWeight: 600,
                                  cursor: 'pointer', transition: 'all 0.2s',
                                }}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Notifications Tab */}
            {activeTab === 'notifications' && (() => {
              const pendingUsers = users.filter(u => u.status === 'pending');
              return (
                <div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Registration Notifications</h2>
                  <p className="text-sm text-gray-600 mb-6">Review and approve or decline students who registered via the public registration page.</p>
                  
                  {pendingUsers.length === 0 ? (
                    <div className="bg-white p-6 rounded-lg shadow text-center text-gray-500">
                      No pending registrations at this time.
                    </div>
                  ) : (
                    <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Registered</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {pendingUsers.map(user => (
                            <tr key={user._id}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.email}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.phone || 'N/A'}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(user.createdAt).toLocaleDateString()}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-3">
                                <button
                                  onClick={() => handleUpdateUserStatus(user._id, 'approved')}
                                  className="bg-green-100 text-green-700 px-3 py-1 rounded hover:bg-green-200 transition-colors"
                                >
                                  Accept
                                </button>
                                <button
                                  onClick={() => handleUpdateUserStatus(user._id, 'declined')}
                                  className="bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200 transition-colors"
                                >
                                  Decline
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">User Management</h2>
                {/* Search Bar for Users */}
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="Search users..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={userSearchTerm}
                    onChange={(e) => setUserSearchTerm(e.target.value)}
                  />
                </div>
                <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          User
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Joined
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {users
                        .filter(user =>
                          user.name?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                          user.email?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
                          user.role?.toLowerCase().includes(userSearchTerm.toLowerCase())
                        )
                        .map(user => (
                          <tr key={user._id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{user.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {user.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                              }`}>
                                {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(user.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <button
                                onClick={() => handleDeleteUser(user._id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Delete
                              </button>
                              <button
                                onClick={() => handleEditUser(user)}
                                className="text-blue-600 hover:text-blue-900 ml-3"
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
            {/* Enrollments Tab */}
            {activeTab === 'enrollments' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Enroll Students in Courses</h2>
                {enrollmentMessage && (
                  <div className={`mb-4 p-4 rounded-md ${enrollmentMessage.includes('successfully') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {enrollmentMessage}
                  </div>
                )}
                <form onSubmit={handleEnrollStudent} className="bg-white rounded-lg shadow p-6 mb-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* ── Student Picker ── */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Select Student</label>

                      {/* If no student selected yet: show search + list */}
                      {!enrollStudentId ? (
                        <>
                          <div className="relative mb-2">
                            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
                            </svg>
                            <input
                              type="text"
                              placeholder="Search student by name or email..."
                              value={enrollStudentSearch}
                              onChange={(e) => setEnrollStudentSearch(e.target.value)}
                              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                            />
                            {enrollStudentSearch && (
                              <button type="button" onClick={() => setEnrollStudentSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">✕</button>
                            )}
                          </div>
                          <div className="border border-gray-200 rounded-md overflow-hidden max-h-52 overflow-y-auto">
                            {users
                              .filter(u => u.role === 'student' &&
                                (u.name.toLowerCase().includes(enrollStudentSearch.toLowerCase()) ||
                                 u.email.toLowerCase().includes(enrollStudentSearch.toLowerCase()))
                              )
                              .map(student => (
                                <button
                                  key={student._id}
                                  type="button"
                                  onClick={() => { setEnrollStudentId(student._id); setEnrollStudentSearch(''); }}
                                  className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-blue-50 border-b border-gray-100 last:border-b-0 transition-colors"
                                >
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                    {student.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-gray-900 truncate">{student.name}</div>
                                    <div className="text-xs text-gray-500 truncate">{student.email}</div>
                                  </div>
                                </button>
                              ))}
                            {users.filter(u => u.role === 'student' &&
                              (u.name.toLowerCase().includes(enrollStudentSearch.toLowerCase()) ||
                               u.email.toLowerCase().includes(enrollStudentSearch.toLowerCase()))
                            ).length === 0 && (
                              <div className="px-4 py-3 text-sm text-gray-400 text-center">No students found</div>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 mt-1">
                            {users.filter(u => u.role === 'student' &&
                              (u.name.toLowerCase().includes(enrollStudentSearch.toLowerCase()) ||
                               u.email.toLowerCase().includes(enrollStudentSearch.toLowerCase()))
                            ).length} student(s)
                          </p>
                        </>
                      ) : (
                        /* If a student IS selected: show card, hide the list */
                        (() => {
                          const sel = users.find(u => u._id === enrollStudentId);
                          return sel ? (
                            <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                                {sel.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-semibold text-gray-900">{sel.name}</div>
                                <div className="text-xs text-gray-500">{sel.email}</div>
                              </div>
                              <button
                                type="button"
                                onClick={() => setEnrollStudentId('')}
                                className="text-xs text-blue-600 hover:text-blue-800 font-medium whitespace-nowrap"
                              >
                                Change
                              </button>
                            </div>
                          ) : null;
                        })()
                      )}
                    </div>

                    {/* ── Course Picker ── */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Select Course</label>
                      <select
                        value={enrollCourseId}
                        onChange={(e) => setEnrollCourseId(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      >
                        <option value="">Choose a course</option>
                        {courses.map(course => (
                          <option key={course._id} value={course._id}>
                            {course.name} ({course.category})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="mt-6">
                    <button
                      type="submit"
                      className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition duration-200 font-medium"
                    >
                      Enroll Student
                    </button>
                  </div>
                </form>

                {/* ── Recently Enrolled ── */}
                <div className="mb-8">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">Recently Enrolled</h3>
                    <span className="text-xs bg-blue-100 text-blue-700 font-semibold px-3 py-1 rounded-full">
                      {recentEnrollments.length} total
                    </span>
                  </div>
                  <div className="bg-white rounded-lg shadow overflow-hidden">
                    {recentEnrollments.length === 0 ? (
                      <div className="px-6 py-8 text-center text-gray-400">
                        <svg className="w-12 h-12 mx-auto mb-3 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        No enrollments yet
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Course</th>
                              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Enrolled On</th>
                              <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-100">
                            {recentEnrollments.map(enrollment => (
                              <tr key={enrollment._id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-5 py-3 whitespace-nowrap">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                                      {(enrollment.studentId?.name || '?').charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="text-sm font-medium text-gray-900">{enrollment.studentId?.name || 'Unknown'}</div>
                                      <div className="text-xs text-gray-500">{enrollment.studentId?.email || ''}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-3 whitespace-nowrap">
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                    📚 {enrollment.courseId?.name || 'Unknown Course'}
                                  </span>
                                </td>
                                <td className="px-5 py-3 whitespace-nowrap text-sm text-gray-500">
                                  {enrollment.enrolledAt ? new Date(enrollment.enrolledAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                                </td>
                                <td className="px-5 py-3 whitespace-nowrap">
                                  <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                    enrollment.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'
                                  }`}>
                                    {enrollment.status ? enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1) : 'Active'}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>

                {/* ── Students & Their Courses ── */}
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold text-gray-900">Students & Their Courses</h3>
                      <span className="text-xs bg-purple-100 text-purple-700 font-semibold px-3 py-1 rounded-full">
                        {users.filter(u => u.role === 'student' && 
                          (u.name.toLowerCase().includes(studentCourseSearchTerm.toLowerCase()) || 
                           u.email.toLowerCase().includes(studentCourseSearchTerm.toLowerCase()))
                        ).length} students
                      </span>
                    </div>
                    {/* Search box for this table */}
                    <div className="relative w-full sm:w-72">
                      <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 105 11a6 6 0 0012 0z" />
                      </svg>
                      <input
                        type="text"
                        placeholder="Search by name or email..."
                        value={studentCourseSearchTerm}
                        onChange={(e) => setStudentCourseSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                      />
                      {studentCourseSearchTerm && (
                        <button type="button" onClick={() => setStudentCourseSearchTerm('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">✕</button>
                      )}
                    </div>
                  </div>
                  <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                            <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Courses Learning</th>
                            <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                          {users.filter(u => u.role === 'student' && 
                            (u.name.toLowerCase().includes(studentCourseSearchTerm.toLowerCase()) || 
                             u.email.toLowerCase().includes(studentCourseSearchTerm.toLowerCase()))
                          ).map(student => {
                            const studentEnrollments = recentEnrollments.filter(
                              e => e.studentId?._id === student._id || e.studentId === student._id
                            );
                            return (
                              <tr key={student._id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-5 py-3 whitespace-nowrap">
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-green-400 to-teal-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                      {student.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                      <div className="text-sm font-medium text-gray-900">{student.name}</div>
                                      <div className="text-xs text-gray-500">{student.email}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-3">
                                  {studentEnrollments.length === 0 ? (
                                    <span className="text-xs text-gray-400 italic">No courses yet</span>
                                  ) : (
                                    <div className="flex flex-wrap gap-1">
                                      {studentEnrollments.map(e => (
                                        <span key={e._id} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                                          {e.courseId?.name || 'Course'}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </td>
                                <td className="px-5 py-3 whitespace-nowrap">
                                  <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold ${
                                    studentEnrollments.length > 0 ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-400'
                                  }`}>
                                    {studentEnrollments.length}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                          {users.filter(u => u.role === 'student' && 
                            (u.name.toLowerCase().includes(studentCourseSearchTerm.toLowerCase()) || 
                             u.email.toLowerCase().includes(studentCourseSearchTerm.toLowerCase()))
                          ).length === 0 && (
                            <tr>
                              <td colSpan="3" className="px-6 py-8 text-center text-gray-400">
                                {studentCourseSearchTerm ? "No matching students found" : "No students registered yet"}
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

              </div>
            )}


            {/* Video Management Tab */}

            {activeTab === 'videos' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Video Management</h2>
                </div>

                                 {/* Video Statistics */}
                 <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-lg p-6 border border-pink-200">
                    <div className="flex items-center">
                      <div className="bg-pink-100 rounded-lg p-3">
                        <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Total Videos</p>
                        <p className="text-2xl font-bold text-gray-900">{videoStats.totalVideos}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-6 border border-purple-200">
                    <div className="flex items-center">
                      <div className="bg-purple-100 rounded-lg p-3">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Courses with Videos</p>
                        <p className="text-2xl font-bold text-gray-900">{videoStats.coursesWithVideos}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
                    <div className="flex items-center">
                      <div className="bg-blue-100 rounded-lg p-3">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-600">Avg Videos/Course</p>
                        <p className="text-2xl font-bold text-gray-900">{videoStats.averageVideosPerCourse}</p>
                      </div>
                    </div>
                  </div>
                </div>

                                 {/* Courses with Videos */}
                 <div className="bg-white rounded-lg shadow overflow-hidden">
                   <div className="px-6 py-4 border-b border-gray-200">
                     <h3 className="text-lg font-medium text-gray-900">Courses with Videos</h3>
                     <p className="text-sm text-gray-600 mt-1">Click on any course to view and manage its videos</p>
                   </div>
                  <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Course
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Instructor
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Videos
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {courses
                          .filter(course => {
                            const courseVideos = course.videos?.length || 0;
                            const legacyVideos = (course.video1 ? 1 : 0) + (course.video2 ? 1 : 0);
                            return courseVideos + legacyVideos > 0;
                          })
                          .map((course) => {
                            const courseVideos = course.videos?.length || 0;
                            const legacyVideos = (course.video1 ? 1 : 0) + (course.video2 ? 1 : 0);
                            const totalVideos = courseVideos + legacyVideos;
                            
                            return (
                              <tr key={course._id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0 h-10 w-10">
                                      {course.imageUrl ? (
                                        <img className="h-10 w-10 rounded-lg object-cover" src={course.imageUrl} alt={course.name} />
                                      ) : (
                                        <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center">
                                          <span className="text-white font-bold text-sm">{course.name.charAt(0)}</span>
                                        </div>
                                      )}
                                    </div>
                                    <div className="ml-4">
                                      <div className="text-sm font-medium text-gray-900">{course.name}</div>
                                      <div className="text-sm text-gray-500">{course.category}</div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {course.instructor}
                                </td>
                                                                 <td className="px-6 py-4 whitespace-nowrap">
                                   <div className="flex items-center">
                                     <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-pink-100 text-pink-800">
                                       {totalVideos} {totalVideos === 1 ? 'video' : 'videos'}
                                     </span>
                                     {courseVideos > 0 && (
                                       <span className="ml-2 text-xs text-gray-500">
                                         ({courseVideos} new format)
                                       </span>
                                     )}
                                   </div>
                                   {/* Show video titles if available */}
                                   {course.videos && course.videos.length > 0 && (
                                     <div className="mt-2 text-xs text-gray-600">
                                       <div className="font-medium mb-1">Uploaded Videos:</div>
                                       {course.videos.slice(0, 3).map((video, idx) => (
                                         <div key={idx} className="flex items-center">
                                           <span className="w-2 h-2 bg-pink-400 rounded-full mr-2"></span>
                                           <span className="truncate">{video.title}</span>
                                         </div>
                                       ))}
                                       {course.videos.length > 3 && (
                                         <div className="text-gray-500 italic">
                                           +{course.videos.length - 3} more videos
                                         </div>
                                       )}
                                     </div>
                                   )}
                                 </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <div className="flex space-x-2">
                                    <Link
                                      to={`/courses/${course._id}`}
                                      className="text-blue-600 hover:text-blue-900 transition duration-200"
                                    >
                                      View Course
                                    </Link>
                                    <Link
                                      to={`/courses/${course._id}/learn`}
                                      className="text-green-600 hover:text-green-900 transition duration-200"
                                    >
                                      Play Videos
                                    </Link>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Courses without Videos */}
                <div className="mt-8 bg-white rounded-lg shadow overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">Courses without Videos</h3>
                  </div>
                  <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Course
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Instructor
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {courses
                          .filter(course => {
                            const courseVideos = course.videos?.length || 0;
                            const legacyVideos = (course.video1 ? 1 : 0) + (course.video2 ? 1 : 0);
                            return courseVideos + legacyVideos === 0;
                          })
                          .map((course) => (
                            <tr key={course._id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10">
                                    {course.imageUrl ? (
                                      <img className="h-10 w-10 rounded-lg object-cover" src={course.imageUrl} alt={course.name} />
                                    ) : (
                                      <div className="h-10 w-10 rounded-lg bg-gradient-to-r from-gray-400 to-gray-600 flex items-center justify-center">
                                        <span className="text-white font-bold text-sm">{course.name.charAt(0)}</span>
                                      </div>
                                    )}
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">{course.name}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {course.instructor}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <Link
                                    to={`/courses/${course._id}`}
                                    className="text-blue-600 hover:text-blue-900 transition duration-200"
                                  >
                                    View Course
                                  </Link>
                                  <Link
                                    to={`/courses/${course._id}/edit`}
                                    className="text-purple-600 hover:text-purple-900 transition duration-200"
                                  >
                                    Add Videos
                                  </Link>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* All Uploaded Videos Overview */}
                <div className="mt-8 bg-white rounded-lg shadow overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-medium text-gray-900">All Uploaded Videos Overview</h3>
                    <p className="text-sm text-gray-600 mt-1">Complete list of all videos uploaded across all courses</p>
                  </div>
                  <div className="overflow-x-auto shadow-sm rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Video Title
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Course
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Duration
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Order
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {courses
                          .filter(course => course.videos && course.videos.length > 0)
                          .flatMap(course => 
                            course.videos.map((video, videoIndex) => ({
                              ...video,
                              courseName: course.name,
                              courseId: course._id
                            }))
                          )
                          .sort((a, b) => a.order - b.order)
                          .map((video, index) => (
                            <tr key={`${video.courseId}-${index}`} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-8 w-8">
                                    <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-pink-500 to-purple-600 flex items-center justify-center">
                                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                      </svg>
                                    </div>
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900">{video.title}</div>
                                    <div className="text-sm text-gray-500 truncate max-w-xs">{video.url}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {video.courseName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {video.duration || 'N/A'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {video.order || 'N/A'}
                              </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <div className="flex space-x-2">
                                    <Link
                                      to={`/courses/${video.courseId}`}
                                      className="text-blue-600 hover:text-blue-900 transition duration-200"
                                    >
                                      View Course
                                    </Link>
                                    <Link
                                      to={`/courses/${video.courseId}/learn`}
                                      className="text-green-600 hover:text-green-900 transition duration-200"
                                    >
                                      Play Video
                                    </Link>
                                    {video._id && (
                                      <button
                                        onClick={() => handleDeleteVideo(video.courseId, video._id)}
                                        className="text-red-600 hover:text-red-900 transition duration-200"
                                      >
                                        Delete
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Certificates Management Tab */}
            {activeTab === 'certificates' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Certificate Management</h2>
                    <p className="text-sm text-slate-500 mt-1">Issue, view, and manage verified graduation certificates for students</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Link
                      to="/verify-certificate"
                      target="_blank"
                      className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-xl hover:bg-slate-200 transition text-sm flex items-center gap-1.5 border border-slate-200"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Open Verification Portal
                    </Link>
                    <button
                      onClick={() => setShowIssueCertModal(true)}
                      className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-md shadow-amber-500/20 cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                      </svg>
                      Issue / Assign Certificate
                    </button>
                  </div>
                </div>

                {/* Search Bar */}
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200/80 flex items-center gap-3">
                  <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={certSearchTerm}
                    onChange={(e) => setCertSearchTerm(e.target.value)}
                    placeholder="Search by Certificate ID, Student Name, Email, or Course..."
                    className="w-full text-sm outline-none text-slate-800 placeholder-slate-400"
                  />
                  {certSearchTerm && (
                    <button onClick={() => setCertSearchTerm('')} className="text-xs text-slate-400 hover:text-slate-600">
                      Clear
                    </button>
                  )}
                </div>

                {/* Certificates Table */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50 text-left text-xs font-bold text-slate-600 uppercase tracking-wider">
                        <tr>
                          <th className="px-4 py-3">Certificate ID</th>
                          <th className="px-4 py-3">Student Name</th>
                          <th className="px-4 py-3">Course / Program</th>
                          <th className="px-4 py-3">Issue Date</th>
                          <th className="px-4 py-3">Grade</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-100 text-sm">
                        {loadingCertificates ? (
                          <tr>
                            <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto mb-2"></div>
                              Loading certificates...
                            </td>
                          </tr>
                        ) : certificates.filter(c => {
                          const s = certSearchTerm.toLowerCase();
                          return (
                            c.certificateId?.toLowerCase().includes(s) ||
                            c.studentName?.toLowerCase().includes(s) ||
                            c.studentEmail?.toLowerCase().includes(s) ||
                            c.courseTitle?.toLowerCase().includes(s)
                          );
                        }).length === 0 ? (
                          <tr>
                            <td colSpan="7" className="px-6 py-12 text-center text-slate-500">
                              <div className="text-3xl mb-2">📜</div>
                              <p className="font-bold text-slate-700">No certificates found</p>
                              <p className="text-xs text-slate-400 mt-1">Issue a new certificate or adjust your search filter</p>
                            </td>
                          </tr>
                        ) : (
                          certificates
                            .filter(c => {
                              const s = certSearchTerm.toLowerCase();
                              return (
                                c.certificateId?.toLowerCase().includes(s) ||
                                c.studentName?.toLowerCase().includes(s) ||
                                c.studentEmail?.toLowerCase().includes(s) ||
                                c.courseTitle?.toLowerCase().includes(s)
                              );
                            })
                            .map((cert) => (
                              <tr key={cert._id} className="hover:bg-slate-50 transition">
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200 text-xs">
                                      {cert.certificateId}
                                    </span>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(cert.certificateId);
                                        setToast(`Copied ${cert.certificateId}`);
                                        setTimeout(() => setToast(''), 2000);
                                      }}
                                      title="Copy ID"
                                      className="text-slate-400 hover:text-slate-600"
                                    >
                                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                      </svg>
                                    </button>
                                  </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <div className="font-bold text-slate-900">{cert.studentName}</div>
                                  {cert.studentEmail && (
                                    <div className="text-xs text-slate-400">{cert.studentEmail}</div>
                                  )}
                                </td>
                                <td className="px-4 py-3">
                                  <div className="font-medium text-slate-800 line-clamp-1">{cert.courseTitle}</div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500">
                                  {new Date(cert.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                                    {cert.grade || 'Passed'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                                    cert.status === 'valid' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-100 text-red-800 border border-red-200'
                                  }`}>
                                    {cert.status === 'valid' ? 'Verified' : 'Revoked'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap text-right text-xs font-medium space-x-2.5">
                                  <Link
                                    to={`/verify-certificate?id=${encodeURIComponent(cert.certificateId)}`}
                                    target="_blank"
                                    className="text-amber-700 hover:text-amber-900 font-bold"
                                  >
                                    View Live
                                  </Link>
                                  <button
                                    onClick={() => openEditSubjects(cert)}
                                    className="text-blue-700 hover:text-blue-900 font-bold cursor-pointer"
                                  >
                                    Subjects
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCertificate(cert._id)}
                                    className="text-red-600 hover:text-red-800 font-bold cursor-pointer"
                                  >
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Edit Certificate Subjects Modal */}
                {editSubjectsCert && (
                  <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-slate-200 text-sm">
                      <div className="flex items-start justify-between pb-4 mb-4 border-b border-slate-100">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">Edit Subjects</h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {editSubjectsCert.studentName} · {editSubjectsCert.courseTitle} · <span className="font-mono">{editSubjectsCert.certificateId}</span>
                          </p>
                        </div>
                        <button
                          onClick={() => setEditSubjectsCert(null)}
                          className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>
                      <SubjectPicker value={editSubjectsValue} onChange={setEditSubjectsValue} />
                      <div className="flex items-center justify-end gap-3 pt-4 mt-4 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setEditSubjectsCert(null)}
                          className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveSubjects}
                          disabled={savingSubjects}
                          className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition shadow-md disabled:opacity-50 cursor-pointer"
                        >
                          {savingSubjects ? 'Saving...' : 'Save Subjects'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Issue Certificate Modal */}
                {showIssueCertModal && (
                  <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto border border-slate-200">
                      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                        <div>
                          <h3 className="text-xl font-bold text-slate-900">Issue / Assign Certificate</h3>
                          <p className="text-xs text-slate-500 mt-0.5">Select a student and course to mark completed & generate certificate</p>
                        </div>
                        <button
                          onClick={() => setShowIssueCertModal(false)}
                          className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1 cursor-pointer"
                        >
                          ✕
                        </button>
                      </div>

                      {/* Quick 1-Click Track Presets */}
                      <div className="mt-4 pt-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Quick Track Presets</label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleQuickPreset('fullstack')}
                            className="text-xs px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold border border-amber-200 transition cursor-pointer"
                          >
                            ⚡ Full-Stack Developer Track
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickPreset('data')}
                            className="text-xs px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold border border-blue-200 transition cursor-pointer"
                          >
                            ⚡ Data Analyst (Excel, Power BI)
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickPreset('data-full')}
                            className="text-xs px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 font-bold border border-blue-200 transition cursor-pointer"
                          >
                            ⚡ Data Analyst (Excel, Power BI, SQL, R, Python)
                          </button>
                        </div>
                      </div>

                      <form onSubmit={handleIssueCertificate} className="mt-5 space-y-4 text-sm">
                        {/* Select Student from Database */}
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Select Registered Student (Optional Auto-Fill)</label>
                          <select
                            value={newCert.studentId || ''}
                            onChange={(e) => handleStudentSelect(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none bg-white text-slate-900 text-sm"
                          >
                            <option value="">-- Or type student details manually below --</option>
                            {users.filter(u => u.role === 'student').map((s) => (
                              <option key={s._id} value={s._id}>
                                {s.name || s.username} ({s.email})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Select Course from Database */}
                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Select Course / Track (Optional Auto-Fill)</label>
                          <select
                            value={newCert.courseId || ''}
                            onChange={(e) => handleCourseSelect(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none bg-white text-slate-900 text-sm"
                          >
                            <option value="">-- Or type course title manually below --</option>
                            {courses.map((c) => (
                              <option key={c._id} value={c._id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Student Full Name *</label>
                          <input
                            type="text"
                            required
                            value={newCert.studentName}
                            onChange={(e) => setNewCert({ ...newCert, studentName: e.target.value })}
                            placeholder="e.g. Abdirahman Mohamed Ali"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Student Email (For dashboard linking)</label>
                          <input
                            type="email"
                            value={newCert.studentEmail}
                            onChange={(e) => setNewCert({ ...newCert, studentEmail: e.target.value })}
                            placeholder="student@example.com"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Course / Program / Bootcamp Title *</label>
                          <input
                            type="text"
                            required
                            list="course-title-suggestions"
                            value={newCert.courseTitle}
                            onChange={(e) => setNewCert({ ...newCert, courseTitle: e.target.value })}
                            placeholder="Type any course or bootcamp name, or pick a suggestion"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                          />
                          <datalist id="course-title-suggestions">
                            {courseTitleSuggestions.map((name) => (
                              <option key={name} value={name} />
                            ))}
                          </datalist>
                          <p className="text-[11px] text-slate-400 mt-1">This exact text is printed as the title on the certificate — type a new name freely, or start typing to pick an existing one.</p>
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Completion Statement (editable)</label>
                          <div className="flex flex-wrap gap-2 mb-1.5">
                            <button
                              type="button"
                              onClick={() => setNewCert({ ...newCert, completionText: 'who has successfully completed the diploma requirements' })}
                              className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold border border-slate-200 cursor-pointer"
                            >
                              Diploma wording
                            </button>
                            <button
                              type="button"
                              onClick={() => setNewCert({ ...newCert, completionText: 'who has successfully completed the bootcamp requirements' })}
                              className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold border border-slate-200 cursor-pointer"
                            >
                              Bootcamp wording
                            </button>
                            <button
                              type="button"
                              onClick={() => setNewCert({ ...newCert, completionText: 'who has successfully completed the training program requirements' })}
                              className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold border border-slate-200 cursor-pointer"
                            >
                              Training wording
                            </button>
                          </div>
                          <input
                            type="text"
                            value={newCert.completionText}
                            onChange={(e) => setNewCert({ ...newCert, completionText: e.target.value })}
                            placeholder="e.g. who has successfully completed the bootcamp requirements"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block font-bold text-slate-800 mb-1">Custom Cert ID (Optional)</label>
                            <input
                              type="text"
                              value={newCert.certificateId}
                              onChange={(e) => setNewCert({ ...newCert, certificateId: e.target.value })}
                              placeholder="Auto-generated if empty"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none uppercase font-mono text-xs"
                            />
                          </div>
                          <div>
                            <label className="block font-bold text-slate-800 mb-1">Grade / Performance</label>
                            <input
                              type="text"
                              value={newCert.grade}
                              onChange={(e) => setNewCert({ ...newCert, grade: e.target.value })}
                              placeholder="e.g. Distinction (98%)"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block font-bold text-slate-800 mb-1">Instructor / Signatory</label>
                          <input
                            type="text"
                            value={newCert.instructor}
                            onChange={(e) => setNewCert({ ...newCert, instructor: e.target.value })}
                            placeholder="Eng. Mucawiye & IftiinHub Academic Team"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                          />
                        </div>

                        <SubjectPicker
                          label="Subjects Taken (shown on certificate)"
                          value={newCert.skills}
                          onChange={(skills) => setNewCert({ ...newCert, skills })}
                        />

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                          <button
                            type="button"
                            onClick={() => setShowIssueCertModal(false)}
                            className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={issuingCert}
                            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition shadow-md disabled:opacity-50 cursor-pointer"
                          >
                            {issuingCert ? 'Issuing Certificate...' : 'Award & Issue Certificate'}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Register User Tab */}
            {activeTab === 'register' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900">Register New User</h2>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="max-w-md mx-auto">
                    <p className="text-gray-600 mb-6 text-center">
                      Create a new user account for the system
                    </p>
                    <div className="text-center">
                      <Link
                        to="/register"
                        className="inline-flex items-center px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition duration-200"
                      >
                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                        </svg>
                        Go to Registration Form
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold text-gray-900">Admin Profile</h2>
                </div>
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="max-w-2xl mx-auto">
                    <div className="flex items-center space-x-6 mb-8">
                      <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-2xl font-bold">
                          {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900">{user?.name || 'Admin User'}</h3>
                        <p className="text-gray-600">{user?.email || 'admin@iftiinhub.com'}</p>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mt-2">
                          Administrator
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Account Information</h4>
                        <div className="space-y-2 text-sm text-gray-600">
                          <div><span className="font-medium">Name:</span> {user?.name || 'Admin User'}</div>
                          <div><span className="font-medium">Email:</span> {user?.email || 'admin@iftiinhub.com'}</div>
                          <div><span className="font-medium">Role:</span> Administrator</div>
                          <div><span className="font-medium">Status:</span> <span className="text-green-600">Active</span></div>
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Quick Actions</h4>
                        <div className="space-y-2">
                          <Link
                            to="/profile"
                            className="block w-full text-left px-3 py-2 text-sm text-purple-600 hover:bg-purple-50 rounded-md transition duration-200"
                          >
                            Edit Profile
                          </Link>
                          <button
                            onClick={() => setActiveTab('users')}
                            className="block w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition duration-200"
                          >
                            Manage Users
                          </button>
                          <button
                            onClick={() => setActiveTab('courses')}
                            className="block w-full text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-md transition duration-200"
                          >
                            Manage Courses
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Projects Tab */}
            {activeTab === 'projects' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Customer Projects &amp; Showcase</h2>
                    <p className="text-sm text-slate-500 mt-1">Manage project logos, system names, and links published on the Home page "Our Customers" section.</p>
                  </div>
                  <button
                    onClick={() => openProjectModal()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm rounded-xl transition shadow-sm shrink-0 cursor-pointer"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add New Project
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  {loadingProjects ? (
                    <div className="p-8 text-center text-slate-500">Loading projects...</div>
                  ) : projects.length === 0 ? (
                    <div className="p-12 text-center">
                      <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 mb-1">No Projects Added Yet</h3>
                      <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">Currently, default customer logos are displayed on the Home page. Add custom projects here to publish your clients' logos and links dynamically.</p>
                      <button
                        onClick={() => openProjectModal()}
                        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-sm rounded-xl transition"
                      >
                        Create First Project
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                            <th className="py-3.5 px-6">Logo</th>
                            <th className="py-3.5 px-6">Project Name</th>
                            <th className="py-3.5 px-6">Website Link</th>
                            <th className="py-3.5 px-6">Description / Category</th>
                            <th className="py-3.5 px-6 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                          {projects.map((proj) => (
                            <tr key={proj._id} className="hover:bg-slate-50/80 transition">
                              <td className="py-4 px-6">
                                <div className="w-16 h-12 rounded-lg bg-slate-50 border border-slate-200 p-1 flex items-center justify-center overflow-hidden">
                                  <img
                                    src={proj.logo}
                                    alt={proj.name}
                                    className="max-h-full max-w-full object-contain"
                                    onError={(e) => { e.target.src = 'https://via.placeholder.com/80x40?text=Logo'; }}
                                  />
                                </div>
                              </td>
                              <td className="py-4 px-6 font-bold text-slate-900">
                                {proj.name}
                              </td>
                              <td className="py-4 px-6 text-blue-600 font-mono text-xs">
                                {proj.link ? (
                                  <a href={proj.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                    {proj.link}
                                  </a>
                                ) : (
                                  <span className="text-slate-400">N/A</span>
                                )}
                              </td>
                              <td className="py-4 px-6 text-slate-600 max-w-xs truncate">
                                {proj.description || 'Enterprise Customer'}
                              </td>
                              <td className="py-4 px-6 text-right space-x-2">
                                <button
                                  onClick={() => openProjectModal(proj)}
                                  className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg text-xs transition cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDeleteProject(proj._id)}
                                  className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded-lg text-xs transition cursor-pointer"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
              </div>
            </div>
  
      {/* Edit User Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-purple-950/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Edit User</h3>
            </div>
            <form onSubmit={handleUpdateUser}>
              <div className="px-6 py-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editUserData.name}
                    onChange={handleEditInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={editUserData.email}
                    onChange={handleEditInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role
                  </label>
                  <select
                    name="role"
                    value={editUserData.role}
                    onChange={handleEditInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="student">Student</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                
                {/* Password Section */}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-medium text-gray-900">Change Password</h4>
                    <button
                      type="button"
                      onClick={() => {
                        setShowPasswordFields(!showPasswordFields);
                        if (!showPasswordFields) {
                          setEditUserData(prev => ({
                            ...prev,
                            password: '',
                            confirmPassword: ''
                          }));
                        }
                      }}
                      className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                    >
                      {showPasswordFields ? 'Cancel Password Change' : 'Change Password'}
                    </button>
                  </div>
                  
                  {showPasswordFields && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          New Password
                        </label>
                        <input
                          type="password"
                          name="password"
                          value={editUserData.password}
                          onChange={handleEditInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Enter new password"
                          minLength="6"
                          required={showPasswordFields}
                        />
                        <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Confirm New Password
                        </label>
                        <input
                          type="password"
                          name="confirmPassword"
                          value={editUserData.confirmPassword}
                          onChange={handleEditInputChange}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Confirm new password"
                          required={showPasswordFields}
                        />
                      </div>
                    </div>
                  )}
                  
                  {!showPasswordFields && (
                    <p className="text-sm text-gray-500">
                      Current password will remain unchanged
                    </p>
                  )}
                </div>
              </div>
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Video Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 bg-purple-950 bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                Add Video to {selectedCourseForVideo?.name}
              </h3>
              <button
                onClick={() => setShowVideoModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddVideo} className="space-y-6">
              {/* Video Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={videoData.title}
                  onChange={handleVideoInputChange}
                  placeholder="e.g., Introduction to HTML"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Video URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Video URL *
                </label>
                <input
                  type="url"
                  name="url"
                  value={videoData.url}
                  onChange={handleVideoInputChange}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Supports YouTube, Vimeo, and direct video URLs
                </p>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration
                </label>
                <input
                  type="text"
                  name="duration"
                  value={videoData.duration}
                  onChange={handleVideoInputChange}
                  placeholder="e.g., 15:30"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Format: MM:SS or HH:MM:SS
                </p>
              </div>

              {/* Section */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Course Section
                </label>
                <select
                  name="section"
                  value={videoData.section}
                  onChange={handleVideoInputChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select a section...</option>
                  {selectedCourseForVideo && selectedCourseForVideo.sections && selectedCourseForVideo.sections.map(section => (
                    <option key={section.id} value={section.id}>{section.title}</option>
                  ))}
                </select>
                {(!selectedCourseForVideo?.sections || selectedCourseForVideo.sections.length === 0) && (
                  <p className="text-xs text-amber-600 mt-1">
                    No sections available. Create a section first using "Add Section" button.
                  </p>
                )}
              </div>

              {/* Video Preview */}
              {videoData.url && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Preview</h4>
                  <div className="bg-white rounded border p-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m-9-4h10a2 2 0 012 2v8a2 2 0 01-2 2H7a2 2 0 01-2-2v-8a2 2 0 012-2z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{videoData.title || 'Untitled Video'}</p>
                        <p className="text-sm text-gray-500">
                          {videoData.duration || 'Duration not specified'} • {videoData.section.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setShowVideoModal(false)}
                  className="px-6 py-3 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!videoData.title || !videoData.url || addingVideo}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center space-x-2"
                >
                  {addingVideo ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Adding...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      <span>Add Video</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Section Modal */}
      {showSectionModal && (
        <div className="fixed inset-0 bg-purple-950 bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Add New Section to "{selectedCourseForVideo?.name}"
              </h3>
              <button
                onClick={() => setShowSectionModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAddSection} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Section Name *
                </label>
                <input
                  type="text"
                  value={newSectionName}
                  onChange={(e) => setNewSectionName(e.target.value)}
                  placeholder="e.g., Advanced JavaScript, React Basics"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will create a new section where you can organize videos
                </p>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowSectionModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addingSection}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {addingSection ? 'Adding...' : 'Add Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Sections Modal */}
      {showSectionsView && selectedCourseForSections && (
        <div className="fixed inset-0 bg-purple-950 bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Manage Sections for "{selectedCourseForSections?.name}"
              </h3>
              <button
                onClick={() => {
                  setShowSectionsView(false);
                  setEditingSection(null);
                  setEditSectionName('');
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              {selectedCourseForSections.sections && selectedCourseForSections.sections.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="text-md font-medium text-gray-900 mb-4">
                    Course Sections ({selectedCourseForSections.sections.length})
                  </h4>
                  {selectedCourseForSections.sections.map((section, index) => (
                    <div key={section.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      {editingSection && editingSection.id === section.id ? (
                        <form onSubmit={handleUpdateSection} className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Section Name
                            </label>
                            <input
                              type="text"
                              value={editSectionName}
                              onChange={(e) => setEditSectionName(e.target.value)}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              required
                            />
                          </div>
                          <div className="flex justify-end space-x-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSection(null);
                                setEditSectionName('');
                              }}
                              className="px-3 py-1 text-gray-600 bg-gray-100 rounded hover:bg-gray-200 transition-colors text-sm"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors text-sm"
                            >
                              Save
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-medium">
                              {index + 1}
                            </div>
                            <div>
                              <h5 className="font-medium text-gray-900">{section.title}</h5>
                              <p className="text-sm text-gray-500">ID: {section.id}</p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEditSection(section)}
                              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteSection(section.id)}
                              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <div className="mb-4">
                    <svg className="w-12 h-12 mx-auto text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No Sections Yet</h4>
                  <p className="text-gray-500 mb-4">
                    This course doesn't have any sections yet. Create sections to organize your course content.
                  </p>
                  <button
                    onClick={() => {
                      setShowSectionsView(false);
                      openSectionModal(selectedCourseForSections);
                    }}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Add First Section
                  </button>
                </div>
              )}

              {selectedCourseForSections.sections && selectedCourseForSections.sections.length > 0 && (
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setShowSectionsView(false);
                      openSectionModal(selectedCourseForSections);
                    }}
                    className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Add New Section
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {showProjectModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <h3 className="text-lg font-bold">
                {editingProject ? 'Edit Customer Project' : 'Add New Customer Project'}
              </h3>
              <button
                type="button"
                onClick={() => setShowProjectModal(false)}
                className="text-slate-400 hover:text-white transition cursor-pointer"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSaveProject} className="p-6 space-y-4 text-slate-800 text-sm max-h-[80vh] overflow-y-auto">
              <div>
                <label className="block font-bold text-slate-800 mb-1">Project Name *</label>
                <input
                  type="text"
                  required
                  value={projectData.name}
                  onChange={(e) => setProjectData({ ...projectData, name: e.target.value })}
                  placeholder="e.g. Weather Forecasts"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Top Display Image URL (Cover / Screenshot) *</label>
                <input
                  type="text"
                  required
                  value={projectData.image}
                  onChange={(e) => setProjectData({ ...projectData, image: e.target.value, logo: projectData.logo || e.target.value })}
                  placeholder="https://example.com/screenshot.png or image URL"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-xs"
                />
                {projectData.image && (
                  <div className="mt-2 p-2 border border-slate-200 rounded-lg bg-slate-50 flex items-center gap-3">
                    <span className="text-xs text-slate-500 font-semibold">Image Preview:</span>
                    <img
                      src={projectData.image}
                      alt="Top Image Preview"
                      className="h-12 max-w-[140px] object-cover rounded-md"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Description *</label>
                <textarea
                  rows="3"
                  required
                  value={projectData.description}
                  onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
                  placeholder="A responsive web application that fetches real-time data and displays forecast details..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">Technologies (Comma Separated)</label>
                <input
                  type="text"
                  value={projectData.technologies}
                  onChange={(e) => setProjectData({ ...projectData, technologies: e.target.value })}
                  placeholder="e.g. JS, TAILWIND CSS, PHP"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none uppercase text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Live Demo Link (URL)</label>
                  <input
                    type="url"
                    value={projectData.link}
                    onChange={(e) => setProjectData({ ...projectData, link: e.target.value })}
                    placeholder="https://example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">GitHub Link (Optional)</label>
                  <input
                    type="url"
                    value={projectData.githubLink}
                    onChange={(e) => setProjectData({ ...projectData, githubLink: e.target.value })}
                    placeholder="https://github.com/user/repo"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none font-mono text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold transition text-xs shadow-sm"
                >
                  {editingProject ? 'Update Project' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
