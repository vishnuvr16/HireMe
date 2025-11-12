import React from 'react';

const QuestionNavigator = ({ 
  questions, 
  currentIndex, 
  answers, 
  visitedQuestions, 
  markedQuestions, 
  skippedQuestions, 
  expiredQuestions, 
  onQuestionSelect 
}) => {
  const getButtonClass = (index) => {
    let baseClass = "w-full aspect-square flex items-center justify-center border border-gray-200 rounded-lg cursor-pointer font-medium transition-all duration-200 hover:transform hover:-translate-y-1 hover:shadow-md";
    
    if (currentIndex === index) {
      return `${baseClass} bg-[#4361ee] text-white border-[#4361ee]`;
    } else if (answers[index]) {
      return `${baseClass} bg-[#4cc9f0] text-white border-[#4cc9f0]`;
    } else if (markedQuestions[index]) {
      return `${baseClass} bg-[#ff9e00] text-white border-[#ff9e00]`;
    } else if (skippedQuestions[index] || expiredQuestions[index]) {
      return `${baseClass} bg-[#e63946] text-white border-[#e63946]`;
    } else if (!visitedQuestions[index]) {
      return `${baseClass} bg-[#f8f9fa] text-[#2b2d42] border-gray-200`;
    }
    
    return `${baseClass} bg-[#f8f9fa] text-[#2b2d42] border-gray-200`;
  };

  return (
    <div className="grid grid-cols-5 gap-2 mb-6">
      {questions.map((_, index) => (
        <button
          key={index}
          type="button"
          className={getButtonClass(index)}
          onClick={() => onQuestionSelect(index)}
          data-index={index}
        >
          {index + 1}
        </button>
      ))}
    </div>
  );
};

export default QuestionNavigator;