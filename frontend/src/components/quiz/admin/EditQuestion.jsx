import React, { useState , useEffect } from "react";

const EditQuestionModal = ({ isOpen, onClose, question, fields, difficulties, onUpdate }) => {
  const [formData, setFormData] = useState({
    id: "",
    question_text: "",
    field_id: "",
    difficulty_id: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_answer: "",
  });

  // Initialize form data when question changes
  useEffect(() => {
    if (question) {
      setFormData({
        id: question.id,
        question_text: question.question_text,
        field_id: question.field_id,
        difficulty_id: question.difficulty_id,
        option_a: question.option_a,
        option_b: question.option_b,
        option_c: question.option_c,
        option_d: question.option_d,
        correct_answer: question.correct_answer,
      });
    }
  }, [question]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Find field and difficulty names
    const field = fields.find((f) => f.id === formData.field_id);
    const difficulty = difficulties.find((d) => d.id === formData.difficulty_id);

    // Create updated question object
    const updatedQuestion = {
      ...formData,
      field_name: field?.name || "",
      difficulty_name: difficulty?.name || "",
    };

    onUpdate(updatedQuestion);
  };

  if (!isOpen || !question) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">Edit Question</h2>
          <button 
            className="text-gray-500 hover:text-gray-700"
            onClick={onClose}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4">
          <div className="space-y-4">
            <div>
              <label htmlFor="question_text" className="block text-sm font-medium text-gray-700 mb-1">Question Text</label>
              <textarea
                id="question_text"
                name="question_text"
                value={formData.question_text}
                onChange={handleChange}
                rows={3}
                className="w-full p-2 border rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="field_id" className="block text-sm font-medium text-gray-700 mb-1">Field</label>
                <select
                  id="field_id"
                  name="field_id"
                  value={formData.field_id}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                  required
                >
                  <option value="">Select Field</option>
                  {fields.map((field) => (
                    <option key={field.id} value={field.id}>
                      {field.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="difficulty_id" className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                <select
                  id="difficulty_id"
                  name="difficulty_id"
                  value={formData.difficulty_id}
                  onChange={handleChange}
                  className="w-full p-2 border rounded-md"
                  required
                >
                  <option value="">Select Difficulty</option>
                  {difficulties.map((difficulty) => (
                    <option key={difficulty.id} value={difficulty.id}>
                      {difficulty.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="option_a" className="block text-sm font-medium text-gray-700 mb-1">Option A</label>
                <input 
                  id="option_a" 
                  name="option_a" 
                  value={formData.option_a} 
                  onChange={handleChange} 
                  className="w-full p-2 border rounded-md"
                  required 
                />
              </div>

              <div>
                <label htmlFor="option_b" className="block text-sm font-medium text-gray-700 mb-1">Option B</label>
                <input 
                  id="option_b" 
                  name="option_b" 
                  value={formData.option_b} 
                  onChange={handleChange} 
                  className="w-full p-2 border rounded-md"
                  required 
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="option_c" className="block text-sm font-medium text-gray-700 mb-1">Option C</label>
                <input 
                  id="option_c" 
                  name="option_c" 
                  value={formData.option_c} 
                  onChange={handleChange} 
                  className="w-full p-2 border rounded-md"
                  required 
                />
              </div>

              <div>
                <label htmlFor="option_d" className="block text-sm font-medium text-gray-700 mb-1">Option D</label>
                <input 
                  id="option_d" 
                  name="option_d" 
                  value={formData.option_d} 
                  onChange={handleChange} 
                  className="w-full p-2 border rounded-md"
                  required 
                />
              </div>
            </div>

            <div>
              <label htmlFor="correct_answer" className="block text-sm font-medium text-gray-700 mb-1">Correct Answer</label>
              <select
                id="correct_answer"
                name="correct_answer"
                value={formData.correct_answer}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
                required
              >
                <option value="">Select Correct Answer</option>
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 border rounded-md hover:bg-gray-50"
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800"
            >
              Update Question
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditQuestionModal;