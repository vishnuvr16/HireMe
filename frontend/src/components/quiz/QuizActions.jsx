import React from 'react';

const QuizActions = ({
  isPreviousDisabled,
  isLastQuestion,
  isMarked,
  onPrevious,
  onNext,
  onSkip,
  onToggleMark
}) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between gap-4 p-4 bg-gray-50 rounded-xl">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={`py-2 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
            isPreviousDisabled
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300 hover:shadow-sm'
          }`}
          onClick={onPrevious}
          disabled={isPreviousDisabled}
          aria-label="Go to previous question"
        >
          <span className="text-lg">←</span> Previous
        </button>
        
        <button
          type="button"
          className={`py-2 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
            isMarked
              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          } hover:shadow-sm`}
          onClick={onToggleMark}
          aria-label={isMarked ? "Remove mark for review" : "Mark for review"}
        >
          <span className="text-lg">{isMarked ? "★" : "☆"}</span> 
          {isMarked ? "Marked" : "Mark"}
        </button>
        
        <button
          type="button"
          className={`py-2 px-4 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
            isLastQuestion
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300 hover:shadow-sm'
          }`}
          onClick={onSkip}
          disabled={isLastQuestion}
          aria-label="Skip this question"
        >
          <span className="text-lg">↷</span> Skip
        </button>
      </div>
      
      <button
        type="button"
        className={`py-2 px-6 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
          isLastQuestion
            ? 'bg-green-600 text-white hover:bg-green-700 hover:shadow-md'
            : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md'
        }`}
        onClick={onNext}
        aria-label={isLastQuestion ? "Submit quiz" : "Go to next question"}
      >
        {isLastQuestion ? "Submit" : "Next"} <span className="text-lg">{isLastQuestion ? "✓" : "→"}</span>
      </button>
    </div>
  );
};

export default QuizActions;