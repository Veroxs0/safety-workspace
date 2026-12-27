import React, { useState } from 'react';
import './App.css';
import Courses from './Courses';

import logo from './assets/logo.png'; 
// Import your video file here
import factoryVideo from './assets/your-video.mp4'; 

function App() {
  const [view, setView] = useState('home');

  const speak = (msg) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(msg);
    utterance.lang = 'ar-EG';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const openPage = (url) => {
    window.open(url, '_blank');
  };

  const goToCourses = () => {
    setView('courses');
  };

  if (view === 'courses') {
    return <Courses />;
  }

  return (
    <div className="factory-container">
      
      <div className="icons-menu">
        <div 
          className="glass-icon" 
          onMouseEnter={() => speak("هنا تقدر تشوف المصانع ومقاطع حقيقية من أرض الواقع")}
          onClick={() => openPage('https://google.com')}
        >
          <span>Real Life</span>
        </div>

        <div 
          className="glass-icon" 
          onMouseEnter={() => speak("قسم الكورسات التعليمية لتطوير مهاراتك")}
          onClick={goToCourses}
        >
          <span>Courses</span>
        </div>

        <div 
          className="glass-icon" 
          onMouseEnter={() => speak("ادخل وجرب اللعبة التفاعلية الخاصة بنا")}
          onClick={() => openPage('https://google.com')}
        >
          <span>Game</span>
        </div>
      </div>

      <div className="character-section">
        <div className="image-container">
          {/* Replacement: The Video Tag */}
          <video 
            src={factoryVideo} 
            className="character-img" 
            autoPlay 
            loop 
            muted 
            playsInline
          />
        </div>
      </div>

      <div className="footer-logo-left">
        <img src={logo} alt="Logo" className="mini-logo" />
      </div>
    </div>
  );
}

export default App;