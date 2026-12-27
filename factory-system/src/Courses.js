import React, { useState, useEffect } from 'react';
import './Courses.css';

// Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„ÙÙŠØ¯ÙŠÙˆÙ‡Ø§Øª Ø§Ù„Ø£Ø³Ø§Ø³ÙŠØ©
const videoData = [
  { id: 1, title: "Ù…Ù‚Ø¯Ù…Ø© Ø¹Ù† Ø§Ù„Ù…ØµÙ†Ø¹", url: "/Videos/video5.mp4", locked: false, completed: false },
  { id: 2, title: "Ø¥Ø¬Ø±Ø§Ø¡Ø§Øª Ø§Ù„Ø³Ù„Ø§Ù…Ø©", url: "/Videos/video2.mp4", locked: true, completed: false },
  { id: 3, title: "Ø®Ø· Ø§Ù„Ø¥Ù†ØªØ§Ø¬ Ø§Ù„Ù…ØªÙ‚Ø¯Ù…", url: "/Videos/video3.mp4", locked: true, completed: false },
];

function Courses() {
  const [user, setUser] = useState(null);
  const [videos, setVideos] = useState(videoData);
  const [currentVideo, setCurrentVideo] = useState(videoData[0]);

  // 1. ØªØ­Ù…ÙŠÙ„ Ø¨ÙŠØ§Ù†Ø§Øª Ø§Ù„Ù…Ø³ØªØ®Ø¯Ù… ÙˆØ§Ù„Ù…Ø³ØªÙˆÙ‰ Ø¹Ù†Ø¯ ÙØªØ­ Ø§Ù„ØµÙØ­Ø©
  useEffect(() => {
    const savedUser = localStorage.getItem('app_user');
    const savedProgress = localStorage.getItem('video_progress');

    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    if (savedProgress) {
      const completedIds = JSON.parse(savedProgress);
      // ØªØ­Ø¯ÙŠØ« Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„ÙÙŠØ¯ÙŠÙˆÙ‡Ø§Øª Ø¨Ù†Ø§Ø¡Ù‹ Ø¹Ù„Ù‰ Ø§Ù„Ù„ÙŠ Ø®Ù„Øµ Ù‚Ø¨Ù„ ÙƒØ¯Ø©
      const updatedVideos = videoData.map((vid, index) => {
        const isDone = completedIds.includes(vid.id);
        // Ø§Ù„ÙÙŠØ¯ÙŠÙˆ ÙŠØªÙØªØ­ Ù„Ùˆ Ø§Ù„Ù„ÙŠ Ù‚Ø¨Ù„Ù‡ Ø®Ù„Øµ
        const shouldBeUnlocked = index === 0 || completedIds.includes(videoData[index - 1].id);
        return { ...vid, completed: isDone, locked: !shouldBeUnlocked };
      });
      setVideos(updatedVideos);
      
      // Ø®Ù„ÙŠ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ Ø§Ù„Ø­Ø§Ù„ÙŠ Ù‡Ùˆ Ø£ÙˆÙ„ ÙˆØ§Ø­Ø¯ Ù…Ø´ Ø®Ù„ØµØ§Ù†
      const nextVid = updatedVideos.find(v => !v.completed && !v.locked);
      if (nextVid) setCurrentVideo(nextVid);
    }
  }, []);

  // 2. Ø¯Ø§Ù„Ø© ØªØ³Ø¬ÙŠÙ„ Ø§Ù„Ø¯Ø®ÙˆÙ„
  const handleLogin = (name) => {
    if (!name) return alert("Ù…Ù† ÙØ¶Ù„Ùƒ Ø§ÙƒØªØ¨ Ø§Ø³Ù…Ùƒ");
    const newUser = { name: name, loginTime: new Date() };
    setUser(newUser);
    localStorage.setItem('app_user', JSON.stringify(newUser));
  };

  // 3. Ø¯Ø§Ù„Ø© Ø¨ØªØ´ØªØºÙ„ Ø£ÙˆÙ„ Ù…Ø§ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ ÙŠØ®Ù„Øµ
  const handleVideoEnd = (id) => {
    const updatedVideos = videos.map((video, index) => {
      if (video.id === id) {
        return { ...video, completed: true };
      }
      // ÙØªØ­ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ Ø§Ù„ØªØ§Ù„ÙŠ
      if (index > 0 && videos[index - 1].id === id) {
        return { ...video, locked: false };
      }
      return video;
    });

    setVideos(updatedVideos);

    // Ø­ÙØ¸ Ø§Ù„ØªÙ‚Ø¯Ù… ÙÙŠ LocalStorage
    const completedIds = updatedVideos.filter(v => v.completed).map(v => v.id);
    localStorage.setItem('video_progress', JSON.stringify(completedIds));

    alert("Ù…Ø¨Ø±ÙˆÙƒ! Ø®Ù„ØµØª Ø§Ù„Ø¯Ø±Ø³ØŒ Ø§Ù„Ù„ÙŠ Ø¨Ø¹Ø¯Ù‡ Ø§ØªÙØªØ­ Ø¯Ù„ÙˆÙ‚ØªÙŠ.");
  };

  // Ù„Ùˆ Ù…ÙÙŠØ´ Ù…Ø³ØªØ®Ø¯Ù…ØŒ Ø§Ø¹Ø±Ø¶ ØµÙØ­Ø© Ø§Ù„ØªØ³Ø¬ÙŠÙ„
  if (!user) {
    return (
      <div className="login-screen">
        <div className="login-box">
          <h2>Ø³Ø¬Ù„ Ø¨ÙŠØ§Ù†Ø§ØªÙƒ Ù„ØªØ¨Ø¯Ø£ Ø§Ù„ØªØ¹Ù„Ù…</h2>
          <input type="text" id="userName" placeholder="Ø§ÙƒØªØ¨ Ø§Ø³Ù…Ùƒ Ù‡Ù†Ø§..." />
          <button onClick={() => handleLogin(document.getElementById('userName').value)}>
            Ø¨Ø¯Ø¡ Ø§Ù„ÙƒÙˆØ±Ø³
          </button>
        </div>
      </div>
    );
  }

  // Ù„Ùˆ ÙÙŠÙ‡ Ù…Ø³ØªØ®Ø¯Ù…ØŒ Ø§Ø¹Ø±Ø¶ Ø§Ù„ÙƒÙˆØ±Ø³
  return (
    <div className="courses-container">
      <div className="header">
        <h2>Ø£Ù‡Ù„Ø§Ù‹ ÙŠØ§ {user.name} ðŸ‘‹</h2>
        <p>Ø¯ÙˆØ±Ø© Ø§Ù„ØªØµÙ†ÙŠØ¹ Ø§Ù„Ø°ÙƒÙŠ - ØªØªØ¨Ø¹ Ù…Ø³ØªÙˆØ§Ùƒ Ø§Ù„Ø­Ø§Ù„ÙŠ</p>
      </div>
      
      <div className="main-layout">
        {/* Ù…Ø´ØºÙ„ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ */}
        <div className="video-player-section">
          <h3>{currentVideo.title}</h3>
          <video 
            key={currentVideo.url} 
            controls 
            onEnded={() => handleVideoEnd(currentVideo.id)}
            className="main-video"
          >
            <source src={currentVideo.url} type="video/mp4" />
            Ù…ØªØµÙØ­Ùƒ Ù„Ø§ ÙŠØ¯Ø¹Ù… ØªØ´ØºÙŠÙ„ Ø§Ù„ÙÙŠØ¯ÙŠÙˆ.
          </video>
        </div>

        {/* Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø¯Ø±ÙˆØ³ */}
        <div className="playlist">
          <h3>Ù‚Ø§Ø¦Ù…Ø© Ø§Ù„Ø¯Ø±ÙˆØ³</h3>
          {videos.map((video) => (
            <div 
              key={video.id} 
              className={`video-item ${video.locked ? 'locked' : ''} ${video.completed ? 'done' : ''} ${currentVideo.id === video.id ? 'active' : ''}`}
              onClick={() => !video.locked && setCurrentVideo(video)}
            >
              <span className="status-icon">
                {video.completed ? 'âœ…' : video.locked ? 'ðŸ”’' : 'â–¶ï¸'}
              </span>
              <div className="video-info">
                <p className="video-title">{video.title}</p>
                {video.completed && <span className="done-tag">ØªÙ… Ø§Ù„Ù…Ø´Ø§Ù‡Ø¯Ø©</span>}
                {video.locked && <span className="locked-tag">Ù…ØºÙ„Ù‚</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Courses;
