import React from 'react';

const ProcessingSelector = ({ value, onChange }) => {
    const algorithms = [
        {
            id: 'ffmpeg',
            name: 'FFmpeg (Standard)',
            description: 'Fast, general-purpose video processing',
            speed: 'Fast',
            quality: 'Good',
            bestFor: 'Quick transcoding, standard quality',
            icon: '⚡',
            color: '#10b981'
        },
        {
            id: 'handbrake',
            name: 'HandBrake (Quality)',
            description: 'High-quality, film-optimized processing',
            speed: 'Slower',
            quality: 'Excellent',
            bestFor: 'Professional content, archival quality',
            icon: '🎬',
            color: '#8b5cf6'
        },
        {
            id: 'moviepy',
            name: 'MoviePy (Simple)',
            description: 'Simple, straightforward processing',
            speed: 'Moderate',
            quality: 'Good',
            bestFor: 'Simple videos, educational content',
            icon: '📹',
            color: '#3b82f6'
        }
    ];

    const styles = {
        container: {
            margin: '30px 0',
            padding: '20px',
            background: 'rgba(99, 102, 241, 0.05)',
            borderRadius: '16px',
            border: '2px solid rgba(99, 102, 241, 0.2)'
        },
        title: {
            marginBottom: '20px',
            color: '#fff',
            fontSize: '1.2rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
        },
        grid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            marginTop: '15px'
        },
        card: (isSelected, algoColor) => ({
            background: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.05)',
            border: isSelected ? `3px solid ${algoColor}` : '2px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            padding: '20px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            position: 'relative',
            boxShadow: isSelected ? `0 0 30px ${algoColor}40` : 'none'
        }),
        icon: {
            fontSize: '3rem',
            marginBottom: '10px',
            textAlign: 'center'
        },
        cardTitle: {
            color: '#fff',
            margin: '10px 0',
            fontSize: '1.1rem',
            fontWeight: '600',
            textAlign: 'center'
        },
        description: {
            color: 'rgba(255, 255, 255, 0.7)',
            fontSize: '0.9rem',
            margin: '10px 0',
            textAlign: 'center',
            minHeight: '40px'
        },
        statsContainer: {
            display: 'flex',
            gap: '10px',
            margin: '15px 0'
        },
        stat: {
            flex: 1,
            background: 'rgba(0, 0, 0, 0.3)',
            padding: '10px',
            borderRadius: '8px',
            textAlign: 'center'
        },
        statLabel: {
            display: 'block',
            fontSize: '0.7rem',
            color: 'rgba(255, 255, 255, 0.5)',
            marginBottom: '4px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
        },
        statValue: (algoColor) => ({
            display: 'block',
            fontSize: '0.95rem',
            color: algoColor,
            fontWeight: '700'
        }),
        bestFor: {
            fontSize: '0.85rem',
            color: 'rgba(255, 255, 255, 0.6)',
            marginTop: '12px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            textAlign: 'center'
        },
        bestForLabel: {
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: '600'
        },
        selectedBadge: (algoColor) => ({
            position: 'absolute',
            top: '10px',
            right: '10px',
            background: algoColor,
            color: 'white',
            padding: '6px 14px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: '700',
            boxShadow: `0 4px 12px ${algoColor}60`,
            animation: 'pulse 2s ease-in-out infinite'
        })
    };

    return (
        <div style={styles.container}>
            <div style={styles.title}>
                <span style={{ fontSize: '1.5rem' }}>🔧</span>
                <span>Select Processing Algorithm</span>
            </div>
            <div style={styles.grid}>
                {algorithms.map((algo) => {
                    const isSelected = value === algo.id;
                    return (
                        <div
                            key={algo.id}
                            style={styles.card(isSelected, algo.color)}
                            onClick={() => onChange(algo.id)}
                            onMouseEnter={(e) => {
                                if (!isSelected) {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                                    e.currentTarget.style.borderColor = `${algo.color}80`;
                                    e.currentTarget.style.transform = 'translateY(-4px)';
                                    e.currentTarget.style.boxShadow = `0 8px 24px ${algo.color}30`;
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (!isSelected) {
                                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                                    e.currentTarget.style.transform = 'translateY(0)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }
                            }}
                        >
                            <div style={styles.icon}>{algo.icon}</div>
                            <h4 style={styles.cardTitle}>{algo.name}</h4>
                            <p style={styles.description}>{algo.description}</p>
                            <div style={styles.statsContainer}>
                                <div style={styles.stat}>
                                    <span style={styles.statLabel}>Speed</span>
                                    <span style={styles.statValue(algo.color)}>{algo.speed}</span>
                                </div>
                                <div style={styles.stat}>
                                    <span style={styles.statLabel}>Quality</span>
                                    <span style={styles.statValue(algo.color)}>{algo.quality}</span>
                                </div>
                            </div>
                            <p style={styles.bestFor}>
                                <span style={styles.bestForLabel}>Best for:</span> {algo.bestFor}
                            </p>
                            {isSelected && (
                                <div style={styles.selectedBadge(algo.color)}>
                                    ✓ SELECTED
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
            <style>{`
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.7; }
                }
            `}</style>
        </div>
    );
};

export default ProcessingSelector;
