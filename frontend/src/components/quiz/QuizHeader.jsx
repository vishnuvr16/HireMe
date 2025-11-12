import React from 'react';

const QuizHeader = ({ 
  fieldName, 
  difficultyName, 
  currentQuestion, 
  totalQuestions, 
  remainingTime 
}) => {
  // Format remaining time
  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    return `${hours < 10 ? '0' + hours : hours}:${minutes < 10 ? '0' + minutes : minutes}:${secs < 10 ? '0' + secs : secs}`;
  };

  const isTimeWarning = remainingTime <= 60;

  return (
    <div className="bg-white rounded-lg p-6 mb-6 shadow-md">
      <h1 className="text-2xl font-bold text-[#4361ee] m-0 mb-2">Quiz: {fieldName}</h1>
      <h2 className="text-lg font-medium text-[#2b2d42] m-0 mb-4">Difficulty: {difficultyName}</h2>
      
      <div className="flex justify-between bg-gradient-to-r from-[#f0f4ff] to-white p-4 rounded-lg text-base items-center">
        <p className="m-0">Question <span>{currentQuestion}</span> of <span>{totalQuestions}</span></p>
        <p className="m-0">
          Total Time Remaining: 
          <span className={`font-bold text-lg ml-2 ${isTimeWarning ? 'text-[#e63946] animate-pulse' : 'text-[#4361ee]'}`}>
            {formatTime(remainingTime)}
          </span>
        </p>
      </div>
    </div>
  );
};

export default QuizHeader;