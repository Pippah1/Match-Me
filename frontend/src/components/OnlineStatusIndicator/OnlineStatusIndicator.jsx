import React from 'react';
import './OnlineStatusIndicator.css';

const OnlineStatusIndicator = ({ 
    isOnline, 
    size = 'default', 
    showLabel = false, 
    lastSeen = null,
    className = '' 
}) => {
    const formatLastSeen = (lastSeen) => {
        if (!lastSeen) return '';
        
        const now = new Date();
        const lastSeenDate = new Date(lastSeen);
        const diffMs = now - lastSeenDate;
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 30) return `${diffDays}d ago`;
        
        return lastSeenDate.toLocaleDateString();
    };

    const statusIndicator = (
        <div className={`status-indicator ${isOnline ? 'online' : 'offline'} ${size} ${className}`}>
            <div 
                className={`status-dot ${isOnline ? 'status-online' : 'status-offline'}`}
                title={isOnline ? 'Online' : `Last seen: ${formatLastSeen(lastSeen)}`}
            ></div>
        </div>
    );

    if (showLabel) {
        return (
            <div className="status-with-label">
                {statusIndicator}
                <span className={`status-label ${isOnline ? 'online-text' : 'offline-text'}`}>
                    {isOnline ? 'Online' : formatLastSeen(lastSeen)}
                </span>
            </div>
        );
    }

    return statusIndicator;
};

export default OnlineStatusIndicator;
