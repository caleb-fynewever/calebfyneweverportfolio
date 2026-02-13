import React, { useState } from 'react';
import './Valentine.css';
import hamster from '../assets/images/lovehamster.png';

function Valentine() {
  const [answer, setAnswer] = useState(null);
  const [noButtonPosition, setNoButtonPosition] = useState({ top: '50%', left: '50%' });
  const [isNoButtonMoved, setIsNoButtonMoved] = useState(false);

  const yes = () => {
    setAnswer('yes');
  };

  const no = (e) => {
    const button = e.target;
    
    const maxX = window.innerWidth - button.offsetWidth - 100;
    const maxY = window.innerHeight - button.offsetHeight - 100;
    
    const randomX = Math.random() * maxX;
    const randomY = Math.random() * maxY;
    
    setNoButtonPosition({ top: randomY, left: randomX });
    setIsNoButtonMoved(true);
  };

  return (
    <div className="valentine-container">
      <h1>💕 Afomia Will You Be My Valentine? 💕</h1>
      <img 
        src={hamster} 
        alt="Love Hamster" 
        className={`hamster ${answer === 'yes' ? 'spin' : ''}`}
      />
      
      {!answer && (
        <div className="button-container">
          <button className="yes-button" onClick={yes}>Yes! 🔥</button>
          <button 
            className="no-button" 
            onMouseEnter={no}
            style={isNoButtonMoved ? {
              position: 'fixed',
              top: `${noButtonPosition.top}px`,
              left: `${noButtonPosition.left}px`
            } : {}}
          >
            No 💔
          </button>
        </div>
      )}
      
      {answer === 'yes' && <p className="response">Yay! U tha goat! 🥰</p>}
    </div>
  );
}

export default Valentine;