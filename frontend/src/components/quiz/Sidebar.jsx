import React from 'react';
import QuestionNavigator from './QuestionNavigator';
import Legend from './Legend';
import Summary from './Summary';

const Sidebar = ({ 
  questions, 
  currentIndex, 
  answers, 
  visitedQuestions, 
  markedQuestions, 
  skippedQuestions, 
  expiredQuestions, 
  onQuestionSelect 
}) => {
  // Calculate summary statistics
  const answeredCount = answers.filter(answer => answer !== null).length;
  const markedCount = markedQuestions.filter(marked => marked).length;
  const skippedCount = skippedQuestions.filter((skipped, index) => 
    skipped || expiredQuestions[index]
  ).length;
  const notVisitedCount = visitedQuestions.filter(visited => !visited).length;

  return (
    <div>
      <div className="sidebar-header pb-4 border-b border-gray-200 mb-4">
        <h2 className="text-lg font-semibold text-[#4361ee]">Question Navigator</h2>
      </div>

      <QuestionNavigator 
        questions={questions}
        currentIndex={currentIndex}
        answers={answers}
        visitedQuestions={visitedQuestions}
        markedQuestions={markedQuestions}
        skippedQuestions={skippedQuestions}
        expiredQuestions={expiredQuestions}
        onQuestionSelect={onQuestionSelect}
      />
      
      <Legend />
      
      <Summary 
        totalQuestions={questions.length}
        answeredCount={answeredCount}
        markedCount={markedCount}
        skippedCount={skippedCount}
        notVisitedCount={notVisitedCount}
      />
    </div>
  );
};

export default Sidebar;