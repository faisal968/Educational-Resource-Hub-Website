import React from 'react';

function ResourceCard({ resource, user, triggerAuth }) {
  // Real working links for resources
  const getResourceLink = () => {
    if (resource.type === 'pdf') {
      // Real PDF links
      const pdfLinks = [
        'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        'https://www.africau.edu/images/default/sample.pdf',
        'https://www.orimi.com/pdf-test.pdf',
        'https://www.clickdimensions.com/links/TestPDFfile.pdf'
      ];
      return pdfLinks[Math.floor(Math.random() * pdfLinks.length)];
    } else if (resource.type === 'video') {
      // Real YouTube video links
      const videoLinks = [
        'https://www.youtube.com/watch?v=PkZNo7MFNFg', // JavaScript
        'https://www.youtube.com/watch?v=8mAITcNt710', // Python
        'https://www.youtube.com/watch?v=zOjov-2OZ0E', // React
        'https://www.youtube.com/watch?v=8PhdfcX9tG0', // DSA
        'https://www.youtube.com/watch?v=OXGznpKZ_sA', // ML
        'https://www.youtube.com/watch?v=Ke90Tje7VS0'  // Web Dev
      ];
      return videoLinks[Math.floor(Math.random() * videoLinks.length)];
    } else if (resource.type === 'website') {
      // Real educational websites
      const websiteLinks = [
        'https://www.geeksforgeeks.org/',
        'https://www.w3schools.com/',
        'https://www.freecodecamp.org/',
        'https://www.codecademy.com/',
        'https://www.coursera.org/',
        'https://www.khanacademy.org/'
      ];
      return websiteLinks[Math.floor(Math.random() * websiteLinks.length)];
    }
    return '#';
  };

  const handleAction = () => {
    if (!user) {
      triggerAuth('login', () => {
        window.open(getResourceLink(), '_blank');
      });
    } else {
      window.open(getResourceLink(), '_blank');
    }
  };

  const getButtonStyle = () => {
    switch(resource.type) {
      case 'pdf':
        return { background: 'linear-gradient(135deg, #FF5722 0%, #FF7043 100%)' };
      case 'video':
        return { background: 'linear-gradient(135deg, #FF0000 0%, #FF5252 100%)' };
      case 'website':
        return { background: 'linear-gradient(135deg, #2196F3 0%, #03A9F4 100%)' };
      default:
        return { background: 'var(--secondary-color)' };
    }
  };

  const getIcon = () => {
    switch(resource.type) {
      case 'pdf':
        return 'fas fa-file-pdf';
      case 'video':
        return 'fas fa-play-circle';
      case 'website':
        return 'fas fa-external-link-alt';
      default:
        return 'fas fa-file';
    }
  };

  const getButtonText = () => {
    switch(resource.type) {
      case 'pdf':
        return 'Download PDF';
      case 'video':
        return 'Watch Video';
      case 'website':
        return 'Visit Website';
      default:
        return 'Open Resource';
    }
  };

  return (
    <div className="resource-card">
      <div className="resource-icon">
        <i className={getIcon()}></i>
      </div>
      <h3 style={{ marginBottom: '0.8rem', color: 'var(--primary-color)' }}>{resource.title}</h3>
      <p style={{ color: 'var(--accent-color)', fontSize: '0.95rem', margin: '10px 0', lineHeight: '1.5' }}>
        {resource.description}
      </p>
      
      <button 
        className="resource-btn"
        onClick={handleAction}
        style={getButtonStyle()}
      >
        <i className={getIcon()}></i> {getButtonText()}
      </button>
    </div>
  );
}

export default ResourceCard;