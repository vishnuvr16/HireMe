import React, { useState, useEffect } from 'react';
import QuizLayout from '@/components/quiz/QuizLayout';
import Sidebar from '@/components/quiz/Sidebar';
import QuizHeader from '@/components/quiz/QuizHeader';
import QuestionTimer from '@/components/quiz/QuestionTimer';
import QuestionContainer from '@/components/quiz/QuestionContainer';
import QuizActions from '@/components/quiz/QuizActions';
import { useParams, useNavigate } from 'react-router-dom';
import api from '@/services/api';

const Quiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [quizData, setQuizData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [visitedQuestions, setVisitedQuestions] = useState([]);
  const [markedQuestions, setMarkedQuestions] = useState([]);
  const [skippedQuestions, setSkippedQuestions] = useState([]);
  const [expiredQuestions, setExpiredQuestions] = useState([]);
  const [questionTimers, setQuestionTimers] = useState([]);
  const [remainingTime, setRemainingTime] = useState(0);
  const [currentQuestionTime, setCurrentQuestionTime] = useState(30);
  const [isQuizEnded, setIsQuizEnded] = useState(false);
  const [isSidebarActive, setIsSidebarActive] = useState(false);
  const [isQuestionExpired, setIsQuestionExpired] = useState(false);
  const timePerQuestion = 30; // seconds

  // Fetch quiz data
  useEffect(() => {
    const fetchQuizData = async () => {
      try {
        // API call would go here
        const response = await api.get(`/quiz?difficulty_id=${id}`);
        
        const data = response.data.data;
        console.log(data);
        
        // Initialize state arrays
        const questionCount = data.questions.length;
        const initialVisited = Array(questionCount).fill(false);
        initialVisited[0] = true; // First question is visited
        
        setQuizData(data);
        setQuestions(data.questions);
        setAttemptId(data.attempt_id);
        setAnswers(Array(questionCount).fill(null));
        setVisitedQuestions(initialVisited);
        setMarkedQuestions(Array(questionCount).fill(false));
        setSkippedQuestions(Array(questionCount).fill(false));
        setExpiredQuestions(Array(questionCount).fill(false));
        setQuestionTimers(Array(questionCount).fill(timePerQuestion));
        setRemainingTime(questionCount * timePerQuestion); // Total time
        setLoading(false);
      } catch (error) {
        console.error("Error fetching quiz data:", error);
        // Handle error - redirect or show message
      }
    };

    fetchQuizData();
  }, [id]);

  // Total timer
  useEffect(() => {
    if (loading || isQuizEnded) return;
    
    const timer = setInterval(() => {
      setRemainingTime(prevTime => {
        if (prevTime <= 0) {
          clearInterval(timer);
          submitQuiz();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [loading, isQuizEnded]);

  // Question timer
  useEffect(() => {
    if (loading || isQuizEnded || expiredQuestions[currentIndex]) return;
    
    setCurrentQuestionTime(questionTimers[currentIndex]);
    
    const timer = setInterval(() => {
      setCurrentQuestionTime(prevTime => {
        if (prevTime <= 0) {
          clearInterval(timer);
          expireCurrentQuestion();
          return 0;
        }
        
        // Update the questionTimers array
        setQuestionTimers(prev => {
          const updated = [...prev];
          updated[currentIndex] = prevTime - 1;
          return updated;
        });
        
        return prevTime - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [currentIndex, loading, isQuizEnded, expiredQuestions]);

  // Tab switching detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' || document.hasFocus() === false) {
        if (!isQuizEnded) {
          // Uncomment to enable this feature
          // endQuizDueToTabSwitch();
        }
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleVisibilityChange);
    };
  }, [isQuizEnded]);

  const endQuizDueToTabSwitch = async () => {
    setIsQuizEnded(true);
    
    try {
      
      const response = await api.post("/invalidate-quiz", { attempt_id: attemptId }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      console.log(response.data);
      
      alert('Quiz has been invalidated due to tab switching. You will be redirected to the results page.');
      navigate(`/results/${attemptId}`);
    } catch (error) {
      console.error('Error:', error);
      navigate('/dashboard');
    }
  };

  const expireCurrentQuestion = () => {
    setExpiredQuestions(prev => {
      const updated = [...prev];
      updated[currentIndex] = true;
      return updated;
    });
    
    setSkippedQuestions(prev => {
      const updated = [...prev];
      updated[currentIndex] = true;
      return updated;
    });
    
    setIsQuestionExpired(true);
    
    // Auto-advance to next question after 2 seconds if not the last question
    if (currentIndex < questions.length - 1) {
      setTimeout(() => {
        goToNext();
      }, 2000);
    }
  };

  const saveCurrentAnswer = () => {
    // This would be called when moving to another question
    // No need to update if question expired
    if (expiredQuestions[currentIndex]) return;
    
    const currentAnswer = answers[currentIndex];
    if (currentAnswer) {
      // Update skipped status if answered
      setSkippedQuestions(prev => {
        const updated = [...prev];
        updated[currentIndex] = false;
        return updated;
      });
    }
  };

  const handleAnswerChange = (option) => {
    if (expiredQuestions[currentIndex]) return;
    
    setAnswers(prev => {
      const updated = [...prev];
      updated[currentIndex] = option;
      return updated;
    });
    
    // If answered, it's no longer skipped
    setSkippedQuestions(prev => {
      const updated = [...prev];
      updated[currentIndex] = false;
      return updated;
    });
  };

  const loadQuestion = (index) => {
    // Save current question timer
    if (currentIndex !== index) {
      setQuestionTimers(prev => {
        const updated = [...prev];
        updated[currentIndex] = currentQuestionTime;
        return updated;
      });
    }
    
    // Mark as visited
    setVisitedQuestions(prev => {
      const updated = [...prev];
      updated[index] = true;
      return updated;
    });
    
    setCurrentIndex(index);
    
    // Check if question is expired
    setIsQuestionExpired(expiredQuestions[index]);
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      saveCurrentAnswer();
      loadQuestion(currentIndex - 1);
    }
  };

  const goToNext = () => {
    saveCurrentAnswer();
    
    if (currentIndex < questions.length - 1) {
      loadQuestion(currentIndex + 1);
    } else {
      submitQuiz();
    }
  };

  const skipQuestion = () => {
    setSkippedQuestions(prev => {
      const updated = [...prev];
      updated[currentIndex] = true;
      return updated;
    });
    
    if (currentIndex < questions.length - 1) {
      loadQuestion(currentIndex + 1);
    } else {
      // Find first unanswered and non-expired question
      const firstUnanswered = [...Array(questions.length).keys()].find(i => 
        answers[i] === null && !expiredQuestions[i]
      );
      
      if (firstUnanswered !== undefined && firstUnanswered !== currentIndex) {
        loadQuestion(firstUnanswered);
      }
    }
  };

  const toggleMarkQuestion = () => {
    if (expiredQuestions[currentIndex]) return;
    
    setMarkedQuestions(prev => {
      const updated = [...prev];
      updated[currentIndex] = !updated[currentIndex];
      return updated;
    });
  };

  const submitQuiz = async () => {
    saveCurrentAnswer();
    setIsQuizEnded(true);
    
    try {
      // Prepare data for submission
      const answersToSubmit = answers
      .map((answer, index) => 
        answer ? { question_id: questions[index].id, user_answer: answer } : null
      )
      .filter(Boolean);

    console.log("answersToSubmit", answersToSubmit);
      const response = await api.post("/process-answer", {
        attempt_id: attemptId,
        answers: answersToSubmit
      }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      })
      console.log("Submission Response:", response.data);

      // Simulate successful submission
      navigate(`/results/${attemptId}`);
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('An error occurred while submitting your quiz. Please try again.');
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading quiz...</div>;
  }

  return (
    <QuizLayout 
      sidebar={
        <Sidebar 
          questions={questions}
          currentIndex={currentIndex}
          answers={answers}
          visitedQuestions={visitedQuestions}
          markedQuestions={markedQuestions}
          skippedQuestions={skippedQuestions}
          expiredQuestions={expiredQuestions}
          onQuestionSelect={loadQuestion}
          isSidebarActive={isSidebarActive}
        />
      }
      toggleSidebar={() => setIsSidebarActive(!isSidebarActive)}
      isSidebarActive={isSidebarActive}
    >
      <QuizHeader 
        fieldName={quizData.field_name}
        difficultyName={quizData.difficulty_name}
        currentQuestion={currentIndex + 1}
        totalQuestions={questions.length}
        remainingTime={remainingTime}
      />
      
      <div className="bg-white rounded-lg p-8 w-full shadow-md min-h-[50vh]">
        <QuestionTimer 
          time={currentQuestionTime}
          isExpired={isQuestionExpired}
        />
        
        {isQuestionExpired && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-4 text-center text-red-800">
            <h3 className="font-bold">Time expired for this question!</h3>
            <p>You can no longer answer this question. Please move to the next question.</p>
          </div>
        )}
        
        <form id="quiz-form">
          <input type="hidden" id="question-id" name="question_id" value={questions[currentIndex]?.id} />
          <input type="hidden" id="attempt-id" name="attempt_id" value={attemptId} />
          <input type="hidden" id="current-index" name="current_index" value={currentIndex} />
          
          <QuestionContainer 
            question={questions[currentIndex]}
            selectedAnswer={answers[currentIndex]}
            onAnswerChange={handleAnswerChange}
            isDisabled={expiredQuestions[currentIndex]}
          />
          
          <QuizActions 
            isPreviousDisabled={currentIndex === 0}
            isLastQuestion={currentIndex === questions.length - 1}
            isMarked={markedQuestions[currentIndex]}
            onPrevious={goToPrevious}
            onNext={goToNext}
            onSkip={skipQuestion}
            onToggleMark={toggleMarkQuestion}
          />
        </form>
      </div>
    </QuizLayout>
  );
};

export default Quiz;