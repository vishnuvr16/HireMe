import React,{useState,useEffect} from "react";
import EditQuestionModal from "./EditQuestion";
import DeleteQuestionModal from "./DeleteQuestion";


const QuestionsContent = () => {
  // State for filters
  const [fieldFilter, setFieldFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [searchFilter, setSearchFilter] = useState("");

  const mockQuestions = [
    {
      id: "1",
      question_text: "What is the time complexity of a binary search algorithm?",
      field_id: "1",
      field_name: "Computer Science - Programming",
      difficulty_id: "2",
      difficulty_name: "Intermediate",
      option_a: "O(1)",
      option_b: "O(log n)",
      option_c: "O(n)",
      option_d: "O(n log n)",
      correct_answer: "B",
    },
    {
      id: "2",
      question_text: "Which of the following is NOT a JavaScript data type?",
      field_id: "3",
      field_name: "Web Development - Frontend",
      difficulty_id: "1",
      difficulty_name: "Beginner",
      option_a: "String",
      option_b: "Boolean",
      option_c: "Float",
      option_d: "Object",
      correct_answer: "C",
    },
    {
      id: "3",
      question_text: "What does CSS stand for?",
      field_id: "3",
      field_name: "Web Development - Frontend",
      difficulty_id: "1",
      difficulty_name: "Beginner",
      option_a: "Cascading Style Sheets",
      option_b: "Computer Style Sheets",
      option_c: "Creative Style Sheets",
      option_d: "Colorful Style Sheets",
      correct_answer: "A",
    },
  ];

  const fields = [
    { id: "1", name: "Computer Science - Programming" },
    { id: "2", name: "Data Science - Machine Learning" },
    { id: "3", name: "Web Development - Frontend" },
  ];

  const difficulties = [
    { id: "1", name: "Beginner" },
    { id: "2", name: "Intermediate" },
    { id: "3", name: "Advanced" },
  ];
  

  // State for questions
  const [questions, setQuestions] = useState(mockQuestions);
  const [filteredQuestions, setFilteredQuestions] = useState(mockQuestions);

  // State for modals
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);

  // Success message
  const [successMessage, setSuccessMessage] = useState("");

  // Apply filters
  useEffect(() => {
    const filtered = questions.filter((question) => {
      const matchesField = fieldFilter === "" || question.field_id === fieldFilter;
      const matchesDifficulty = difficultyFilter === "" || question.difficulty_id === difficultyFilter;
      const matchesSearch =
        searchFilter === "" ||
        question.question_text.toLowerCase().includes(searchFilter.toLowerCase()) ||
        question.option_a.toLowerCase().includes(searchFilter.toLowerCase()) ||
        question.option_b.toLowerCase().includes(searchFilter.toLowerCase()) ||
        question.option_c.toLowerCase().includes(searchFilter.toLowerCase()) ||
        question.option_d.toLowerCase().includes(searchFilter.toLowerCase());

      return matchesField && matchesDifficulty && matchesSearch;
    });

    setFilteredQuestions(filtered);
  }, [fieldFilter, difficultyFilter, searchFilter, questions]);

  // Handle edit question
  const handleEditQuestion = (question) => {
    setCurrentQuestion(question);
    setShowEditModal(true);
  };

  // Handle delete question
  const handleDeleteQuestion = (question) => {
    setCurrentQuestion(question);
    setShowDeleteModal(true);
  };

  // Update question
  const updateQuestion = (updatedQuestion) => {
    setQuestions((prev) => prev.map((q) => (q.id === updatedQuestion.id ? updatedQuestion : q)));
    setShowEditModal(false);
    setSuccessMessage("Question updated successfully!");

    // Clear success message after 3 seconds
    setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  };

  // Delete question
  const deleteQuestion = (questionId) => {
    setQuestions((prev) => prev.filter((q) => q.id !== questionId));
    setShowDeleteModal(false);
    setSuccessMessage("Question deleted successfully!");

    // Clear success message after 3 seconds
    setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  };

  return (
    <div>
      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-100 text-green-800 p-4 rounded-md mb-4 text-center">{successMessage}</div>
      )}

      {/* Filter Section */}
      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <select 
              value={fieldFilter} 
              onChange={(e) => setFieldFilter(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="">All Fields</option>
              {fields.map((field) => (
                <option key={field.id} value={field.id}>
                  {field.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select 
              value={difficultyFilter} 
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="">All Difficulties</option>
              {difficulties.map((difficulty) => (
                <option key={difficulty.id} value={difficulty.id}>
                  {difficulty.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <input
              placeholder="Search questions..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full p-2 border rounded-md"
            />
          </div>
        </div>
      </div>

      {/* Questions Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-900 text-white">
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Question</th>
              <th className="p-3 text-left">Field</th>
              <th className="p-3 text-left">Difficulty</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredQuestions.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-4 text-center text-gray-500">
                  No questions found
                </td>
              </tr>
            ) : (
              filteredQuestions.map((question) => (
                <tr
                  key={question.id}
                  className="border-b hover:bg-gray-50"
                  data-field-id={question.field_id}
                  data-difficulty-id={question.difficulty_id}
                  data-question-text={question.question_text}
                  data-option-a={question.option_a}
                  data-option-b={question.option_b}
                  data-option-c={question.option_c}
                  data-option-d={question.option_d}
                  data-correct-answer={question.correct_answer}
                >
                  <td className="p-3">{question.id}</td>
                  <td className="p-3">
                    {question.question_text.length > 100
                      ? `${question.question_text.substring(0, 100)}...`
                      : question.question_text}
                  </td>
                  <td className="p-3">{question.field_name}</td>
                  <td className="p-3">{question.difficulty_name}</td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditQuestion(question)}
                        className="px-3 py-1 border rounded-md text-sm flex items-center gap-1 hover:bg-gray-50"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                        </svg>
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(question)}
                        className="px-3 py-1 bg-red-600 text-white rounded-md text-sm flex items-center gap-1 hover:bg-red-700"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {showEditModal && (
        <EditQuestionModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          question={currentQuestion}
          fields={fields}
          difficulties={difficulties}
          onUpdate={updateQuestion}
        />
      )}

      {showDeleteModal && (
        <DeleteQuestionModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          question={currentQuestion}
          onDelete={deleteQuestion}
        />
      )}
    </div>
  );
};

export default QuestionsContent;