import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import AuthWrapper from './components/AuthWrapper';
import Navbar from './components/Navbar';
import PageLayout from './components/PageLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import ClientDetail from './pages/ClientDetail';
import Vendors from './pages/Vendors';
import VendorDetail from './pages/VendorDetail';
import Licenses from './pages/Licenses';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import NotificationCenter from './pages/NotificationCenter';

function AppContent() {
  const [darkMode, setDarkMode] = useState(() => {
    // Initialize dark mode from localStorage or system preference
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode !== null) {
      return JSON.parse(savedDarkMode);
    }
    // Check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  
  const location = useLocation();
  const showNavbar = location.pathname !== '/login';

  // Apply dark mode to document and save to localStorage
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      darkMode 
        ? 'bg-dark-900 text-gray-100' 
        : 'bg-gray-50 text-gray-900'
    }`}>
      {showNavbar && <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />}
      <AuthWrapper>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PageLayout><Dashboard /></PageLayout>} />
          <Route path="/dashboard" element={<PageLayout><Dashboard /></PageLayout>} />
          <Route path="/clients" element={<PageLayout><Clients /></PageLayout>} />
          <Route path="/clients/:id" element={<PageLayout><ClientDetail /></PageLayout>} />
          <Route path="/vendors" element={<PageLayout><Vendors /></PageLayout>} />
          <Route path="/vendors/:id" element={<PageLayout><VendorDetail /></PageLayout>} />
          <Route path="/licenses" element={<PageLayout><Licenses /></PageLayout>} />
          <Route path="/reports" element={<PageLayout><Reports /></PageLayout>} />
          <Route path="/settings" element={<PageLayout><Settings /></PageLayout>} />
          <Route path="/notifications" element={<PageLayout><NotificationCenter /></PageLayout>} />
        </Routes>
      </AuthWrapper>
    </div>
  );
}

function App() {
  return (
  <Router>
      <AppContent />
    </Router>
  );
}

export default App;