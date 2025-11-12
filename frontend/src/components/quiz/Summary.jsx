import React from 'react';

const Summary = ({ 
  totalQuestions, 
  answeredCount, 
  markedCount, 
  skippedCount, 
  notVisitedCount 
}) => {
  const summaryItems = [
    { label: 'Total Questions:', value: totalQuestions },
    { label: 'Answered:', value: answeredCount },
    { label: 'Marked for Review:', value: markedCount },
    { label: 'Skipped/Expired:', value: skippedCount },
    { label: 'Not Visited:', value: notVisitedCount }
  ];

  return (
    <div className="mb-6 bg-[#f8f9fa] p-4 rounded-lg">
      <h3 className="text-base font-medium mt-0 mb-3">Summary</h3>
      
      {summaryItems.map((item, index) => (
        <div key={index} className="flex justify-between mb-1 text-sm">
          <span>{item.label}</span>
          <span className="font-medium">{item.value}</span>
        </div>
      ))}
    </div>
  );
};

export default Summary;