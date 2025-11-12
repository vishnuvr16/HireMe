import React from 'react';

const QuestionTimer = ({ time, isExpired }) => {
  const getTimerClass = () => {
    if (time <= 5) return "text-[#e63946] animate-pulse duration-500";
    if (time <= 10) return "text-[#ff9800] animate-pulse duration-1000";
    return "";
  };

  return (
    <div className="text-2xl font-bold text-center mb-4 p-2 rounded-lg bg-gray-100">
      Time for this question: <span className={getTimerClass()}>{time}</span> seconds
    </div>
  );
};

export default QuestionTimer;