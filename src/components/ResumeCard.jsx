import React from 'react';

export default function ResumeCard({ 
  primaryTitle, 
  secondaryTitle, 
  metaRight, 
  dateRange, 
  highlights = [], 
  techStack 
}) {
  return (
    <div 
      style={{ 
        borderLeft: '2px solid #000', 
        paddingLeft: '1.25rem', 
        marginBottom: '2rem',
        position: 'relative'
      }}
      className="resume-card-container"
    >
      {/* Visual Dot on border */}
      <div 
        style={{
          width: '8px',
          height: '8px',
          backgroundColor: '#000',
          position: 'absolute',
          left: '-5px',
          top: '6px'
        }}
      />
      
      <div className="resume-row" style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.05rem' }}>
        <span>{primaryTitle}</span>
        {metaRight && <span className="mono" style={{ fontSize: '0.95rem' }}>{metaRight}</span>}
      </div>

      <div className="resume-subrow" style={{ display: 'flex', justifyContent: 'space-between', fontStyle: 'italic', fontSize: '0.95rem', marginBottom: '0.5rem' }}>
        <span>{secondaryTitle}</span>
        <span>{dateRange}</span>
      </div>

      {techStack && (
        <div className="mono" style={{ fontSize: '0.8rem', fontWeight: 'bold', margin: '0.5rem 0', textTransform: 'uppercase' }}>
          Tech: {techStack}
        </div>
      )}

      {highlights.length > 0 && (
        <ul className="resume-bullets" style={{ listStyleType: 'square', paddingLeft: '1.1rem', fontSize: '0.95rem' }}>
          {highlights.map((bullet, idx) => (
            <li key={idx} style={{ marginBottom: '0.25rem' }}>{bullet}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
