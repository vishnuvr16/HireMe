import React,{useState,useEffect} from "react";

const ResultsModal = ({ isOpen, onClose, attemptId }) => {
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(null);
  const [answers, setAnswers] = useState([]);

  useEffect(() => {
    if (isOpen && attemptId) {
      // In a real app, this would fetch data from the API
      setLoading(true);

      // Simulate API call
      setTimeout(() => {
        setAttempt(mockAttempt);
        setAnswers(mockAnswers);
        setLoading(false);
      }, 500);
    }
  }, [isOpen, attemptId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">Quiz Results</h2>
          <button 
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="p-4">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900"></div>
            </div>
          ) : (
            <>
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <h3 className="text-lg font-semibold mb-2">Summary</h3>
                <p>
                  Student: <strong>{attempt.name}</strong>
                </p>
                <p>
                  Field: <strong>{attempt.field_name}</strong>
                </p>
                <p>
                  Difficulty: <strong>{attempt.difficulty_name}</strong>
                </p>
                <p>
                  Date: <strong>{new Date(attempt.created_at).toLocaleString()}</strong>
                </p>
                <p>
                  Status: <strong>{attempt.is_valid ? "Valid" : "Invalid (Tab Switching Detected)"}</strong>
                </p>

                {attempt.is_valid ? (
                  <>
                    <p>
                      Questions Attempted: <strong>{answers.length}</strong>
                    </p>
                    <p>
                      Correct Answers: <strong>{attempt.score}</strong>
                    </p>
                    <p>
                      Incorrect Answers: <strong>{answers.length - attempt.score}</strong>
                    </p>
                    <p>
                      Score: <strong>{((attempt.score / answers.length) * 100).toFixed(1)}%</strong>
                    </p>
                  </>
                ) : (
                  <p className="text-red-600 font-semibold">This quiz attempt was invalidated due to tab switching.</p>
                )}
              </div>

              {attempt.is_valid && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Question Details</h3>

                  {answers.map((answer, index) => (
                    <div
                      key={index}
                      className={`mb-6 p-4 rounded-lg ${answer.is_correct ? "bg-green-50" : "bg-red-50"}`}
                    >
                      <h4 className="font-semibold mb-2">Question {index + 1}</h4>
                      <p className="mb-4">{answer.question_text}</p>

                      <div className="space-y-2">
                        <div
                          className={`p-2 rounded ${
                            answer.correct_answer === "A"
                              ? "bg-green-100"
                              : answer.user_answer === "A" && !answer.is_correct
                                ? "bg-red-100"
                                : "bg-gray-50"
                          }`}
                        >
                          <span className="font-semibold">A:</span> {answer.option_a}
                          {answer.user_answer === "A" && (
                            <span className="ml-2 text-sm font-semibold">(Student's Answer)</span>
                          )}
                        </div>

                        <div
                          className={`p-2 rounded ${
                            answer.correct_answer === "B"
                              ? "bg-green-100"
                              : answer.user_answer === "B" && !answer.is_correct
                                ? "bg-red-100"
                                : "bg-gray-50"
                          }`}
                        >
                          <span className="font-semibold">B:</span> {answer.option_b}
                          {answer.user_answer === "B" && (
                            <span className="ml-2 text-sm font-semibold">(Student's Answer)</span>
                          )}
                        </div>

                        <div
                          className={`p-2 rounded ${
                            answer.correct_answer === "C"
                              ? "bg-green-100"
                              : answer.user_answer === "C" && !answer.is_correct
                                ? "bg-red-100"
                                : "bg-gray-50"
                          }`}
                        >
                          <span className="font-semibold">C:</span> {answer.option_c}
                          {answer.user_answer === "C" && (
                            <span className="ml-2 text-sm font-semibold">(Student's Answer)</span>
                          )}
                        </div>

                        <div
                          className={`p-2 rounded ${
                            answer.correct_answer === "D"
                              ? "bg-green-100"
                              : answer.user_answer === "D" && !answer.is_correct
                                ? "bg-red-100"
                                : "bg-gray-50"
                          }`}
                        >
                          <span className="font-semibold">D:</span> {answer.option_d}
                          {answer.user_answer === "D" && (
                            <span className="ml-2 text-sm font-semibold">(Student's Answer)</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultsModal;