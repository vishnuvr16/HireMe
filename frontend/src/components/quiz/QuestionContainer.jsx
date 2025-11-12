import React from 'react';

const QuestionContainer = ({ 
  question, 
  selectedAnswer, 
  onAnswerChange, 
  isDisabled 
}) => {
  const options = [
    { label: 'A', value: question?.option_a },
    { label: 'B', value: question?.option_b },
    { label: 'C', value: question?.option_c },
    { label: 'D', value: question?.option_d }
  ];

  return (
    <div className={`mb-8 w-full ${isDisabled ? 'opacity-70 pointer-events-none' : ''}`}>
      <h3 className="text-xl font-medium mt-0 mb-6 leading-relaxed text-[#4361ee] pb-2 border-b border-gray-200">
        {question?.question_text}
      </h3>
      
      <div className="grid gap-4">
        {options.map((option) => (
          <div 
            key={option.label}
            className="relative border border-gray-200 rounded-lg p-2 transition-all duration-300 hover:bg-[#f0f4ff] hover:border-[#4361ee] hover:-translate-y-1"
          >
            <input
              type="radio"
              id={`option-${option.label.toLowerCase()}`}
              name="answer"
              value={option.label}
              checked={selectedAnswer === option.label}
              onChange={() => onAnswerChange(option.label)}
              className="absolute opacity-0"
              disabled={isDisabled}
            />
            <label
              htmlFor={`option-${option.label.toLowerCase()}`}
              className="flex items-start py-3 px-3 pl-12 cursor-pointer relative w-full box-border"
            >
              <span className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 border-2 border-[#4361ee] rounded-full bg-white flex-shrink-0 transition-all duration-200">
                {selectedAnswer === option.label && (
                  <span className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#4361ee] animate-scale-in"></span>
                )}
              </span>
              <span className="block ml-2">{option.value}</span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionContainer;