import React, { useState } from 'react';
import axios from 'axios';

function Profile({ user, triggerAuth }) {
  const [editMode, setEditMode] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user.name,
    email: user.email
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [notifications, setNotifications] = useState({
    emailUpdates: true,
    courseNotifications: true,
    quizReminders: false,
    weeklyReport: true
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Sample statistics (you should fetch these from backend)
  const userStats = {
    coursesEnrolled: 4,
    quizzesCompleted: 8,
    averageScore: 85,
    learningStreak: 7,
    totalStudyHours: 42
  };

  // Real achievements data
  const achievements = [
    { id: 1, title: 'First Course', icon: '🎓', description: 'Completed your first course', unlocked: true },
    { id: 2, title: 'Quiz Master', icon: '⭐', description: 'Scored 100% on 5 quizzes', unlocked: true },
    { id: 3, title: 'Quick Learner', icon: '📚', description: 'Completed 3 courses in one month', unlocked: true },
    { id: 4, title: 'Perfect Score', icon: '🏆', description: 'Get 100% on any quiz', unlocked: false },
    { id: 5, title: 'Course Explorer', icon: '🔍', description: 'Enroll in 5 different courses', unlocked: false },
    { id: 6, title: 'Weekly Warrior', icon: '⚔️', description: 'Study for 7 consecutive days', unlocked: true }
  ];

  const handleEditProfile = () => {
    setEditMode(true);
  };

  const handleSaveProfile = async () => {
    if (!profileData.name.trim() || !profileData.email.trim()) {
      setMessage({ type: 'error', text: 'Name and email are required' });
      return;
    }

    setLoading(true);
    try {
      // In a real app, you would call an API to update the profile
      // await axios.put(`http://localhost:5000/api/users/${user.id}`, profileData);
      
      // Simulate API call
      setTimeout(() => {
        user.name = profileData.name;
        user.email = profileData.email;
        setEditMode(false);
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setLoading(false);
        
        // Clear message after 3 seconds
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }, 1000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile' });
      setLoading(false);
    }
  };

  const handleChangePassword = () => {
    if (!passwordData.currentPassword) {
      setMessage({ type: 'error', text: 'Current password is required' });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }

    // In a real app, you would call an API to change password
    setMessage({ type: 'success', text: 'Password changed successfully!' });
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleNotificationToggle = (setting) => {
    setNotifications(prev => ({
      ...prev,
      [setting]: !prev[setting]
    }));
    
    // In a real app, you would save this to backend
    setMessage({ type: 'success', text: 'Notification settings updated!' });
    setTimeout(() => setMessage({ type: '', text: '' }), 2000);
  };

  const handleExportData = () => {
    const data = {
      profile: user,
      statistics: userStats,
      achievements: achievements.filter(a => a.unlocked),
      enrolledCourses: ['Data Structures', 'Web Development', 'Machine Learning', 'Database Systems'],
      quizHistory: [
        { quiz: 'DSA Basics', score: 100, date: '2024-01-15' },
        { quiz: 'HTML Fundamentals', score: 85, date: '2024-01-20' }
      ]
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `educational-hub-data-${user.name}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setMessage({ type: 'success', text: 'Data exported successfully!' });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const handleDeleteAccount = () => {
    if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
      // In a real app, you would call an API to delete account
      setMessage({ type: 'warning', text: 'Account deletion requested. This feature would call the backend API.' });
    }
  };

  return (
    <div className="profile">
      <h1 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>
        <i className="fas fa-user-circle"></i> My Profile
      </h1>
      <p style={{ color: 'var(--accent-color)', marginBottom: '2.5rem' }}>
        Manage your account settings and track your learning progress
      </p>

      {message.text && (
        <div className={`${message.type === 'success' ? 'success' : message.type === 'error' ? 'error' : 'warning'}`} style={{ marginBottom: '1.5rem' }}>
          <i className={`fas ${message.type === 'success' ? 'fa-check-circle' : message.type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}`}></i>
          {message.text}
        </div>
      )}

      <div className="dashboard-grid">
        {/* Personal Information Card */}
        <div className="dashboard-card">
          <h3 className="card-title">
            <i className="fas fa-user"></i> Personal Information
          </h3>
          
          {editMode ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Full Name</label>
                <input
                  type="text"
                  value={profileData.name}
                  onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                  className="form-input"
                  placeholder="Enter your name"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Email Address</label>
                <input
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                  className="form-input"
                  placeholder="Enter your email"
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                <button 
                  className="vip-btn" 
                  onClick={handleSaveProfile}
                  disabled={loading}
                  style={{ background: 'var(--success)', flex: 1 }}
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> Saving...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save"></i> Save Changes
                    </>
                  )}
                </button>
                <button 
                  className="vip-btn"
                  onClick={() => setEditMode(false)}
                  style={{ background: 'var(--accent-color)', flex: 1 }}
                >
                  <i className="fas fa-times"></i> Cancel
                </button>
              </div>
            </div>
          ) : (
            <div style={{ lineHeight: '1.8' }}>
              <div style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--light-bg)' }}>
                <p><strong>Name:</strong> {user.name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Member Since:</strong> {new Date(user.registration_date).toLocaleDateString()}</p>
                <p><strong>Account Status:</strong> <span style={{ color: 'var(--success)', fontWeight: '600' }}>Active</span></p>
              </div>
              <button 
                className="vip-btn" 
                onClick={handleEditProfile}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                <i className="fas fa-edit"></i> Edit Profile
              </button>
            </div>
          )}
        </div>

       
        {/* Achievements Card */}
        <div className="dashboard-card">
          <h3 className="card-title">
            <i className="fas fa-trophy"></i> Achievements
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.8rem' }}>
            {achievements.map(achievement => (
              <div 
                key={achievement.id}
                style={{
                  padding: '0.8rem',
                  background: achievement.unlocked ? 'var(--light-bg)' : 'rgba(0,0,0,0.05)',
                  borderRadius: '8px',
                  textAlign: 'center',
                  opacity: achievement.unlocked ? 1 : 0.5,
                  border: achievement.unlocked ? '2px solid var(--secondary-color)' : '1px solid var(--light-bg)'
                }}
                title={achievement.description}
              >
                <div style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>
                  {achievement.icon}
                </div>
                <div style={{ 
                  fontSize: '0.8rem', 
                  fontWeight: '500',
                  color: achievement.unlocked ? 'var(--primary-color)' : 'var(--accent-color)'
                }}>
                  {achievement.title}
                </div>
                {!achievement.unlocked && (
                  <div style={{ fontSize: '0.7rem', marginTop: '0.2rem', color: 'var(--accent-color)' }}>
                    Locked
                  </div>
                )}
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1.5rem', textAlign: 'center', color: 'var(--accent-color)' }}>
            {achievements.filter(a => a.unlocked).length} of {achievements.length} unlocked
          </div>
        </div>

        {/* Account Settings Card */}
        <div className="dashboard-card">
          <h3 className="card-title">
            <i className="fas fa-cog"></i> Account Settings
          </h3>
          
          {/* Change Password Section */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '0.8rem', color: 'var(--primary-color)' }}>Change Password</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <input
                type="password"
                placeholder="Current Password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                className="form-input"
              />
              <input
                type="password"
                placeholder="New Password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                className="form-input"
              />
              <input
                type="password"
                placeholder="Confirm New Password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                className="form-input"
              />
              <button 
                className="vip-btn"
                onClick={handleChangePassword}
                style={{ background: 'var(--warning)' }}
              >
                <i className="fas fa-key"></i> Change Password
              </button>
            </div>
          </div>

          {/* Notifications Section */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ marginBottom: '0.8rem', color: 'var(--primary-color)' }}>Notifications</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem' }}>
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                  <button
                    onClick={() => handleNotificationToggle(key)}
                    style={{
                      width: '50px',
                      height: '24px',
                      background: value ? 'var(--success)' : 'var(--light-bg)',
                      border: 'none',
                      borderRadius: '12px',
                      position: 'relative',
                      cursor: 'pointer',
                      transition: 'all 0.3s'
                    }}
                  >
                    <div style={{
                      position: 'absolute',
                      top: '2px',
                      left: value ? '28px' : '2px',
                      width: '20px',
                      height: '20px',
                      background: 'white',
                      borderRadius: '50%',
                      transition: 'left 0.3s'
                    }} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Account Actions */}
          <div>
            <h4 style={{ marginBottom: '0.8rem', color: 'var(--primary-color)' }}>Account Actions</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <button 
                className="vip-btn"
                onClick={handleExportData}
                style={{ background: 'var(--info)' }}
              >
                <i className="fas fa-download"></i> Export My Data
              </button>
              <button 
                className="vip-btn"
                onClick={handleDeleteAccount}
                style={{ background: 'var(--danger)' }}
              >
                <i className="fas fa-trash-alt"></i> Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;