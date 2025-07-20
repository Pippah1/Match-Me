import React from 'react';

const TypingIndicator = ({ username }) => {
    return (
        <div className="typing-indicator">
            <div className="typing-bubble">
                <span className="typing-text">{username} is typing</span>
                <div className="typing-dots">
                    <div className="dot"></div>
                    <div className="dot"></div>
                    <div className="dot"></div>
                </div>
            </div>
        </div>
    );
};

export default TypingIndicator;
