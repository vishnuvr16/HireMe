import React from 'react';

const Legend = () => {
  const legendItems = [
    { color: '#4361ee', label: 'Current Question' },
    { color: '#4cc9f0', label: 'Answered' },
    { color: '#ff9e00', label: 'Marked for Review' },
    { color: '#e63946', label: 'Skipped/Expired' },
    { color: '#f8f9fa', label: 'Not Yet Visited' }
  ];

  return (
    <div className="mb-6 bg-[#f8f9fa] p-4 rounded-lg">
      <h3 className="text-base font-medium mt-0 mb-3">Legend</h3>
      
      {legendItems.map((item, index) => (
        <div key={index} className="flex items-center mb-2 text-sm">
          <div 
            className="w-4 h-4 rounded mr-2" 
            style={{ backgroundColor: item.color }}
          ></div>
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default Legend;