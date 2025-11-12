import React,{useState,useEffect} from "react";

const AddQuestionContent = () => {
  const [formData, setFormData] = useState({
    field_id: "",
    difficulty_id: "",
    question_text: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_answer: "",
  });

  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState([]);

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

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

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate form
    const newErrors = [];

    if (!formData.question_text.trim()) {
      newErrors.push("Question text is required");
    }

    if (
      !formData.option_a.trim() ||
      !formData.option_b.trim() ||
      !formData.option_c.trim() ||
      !formData.option_d.trim()
    ) {
      newErrors.push("All options are required");
    }

    if (!formData.correct_answer) {
      newErrors.push("Valid correct answer is required");
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
      setSuccess(false);
      return;
    }

    // Clear errors
    setErrors([]);

    // In a real app, this would send data to the API
    // For now, just show success message and reset form
    setSuccess(true);

    // Reset form
    setFormData({
      field_id: "",
      difficulty_id: "",
      question_text: "",
      option_a: "",
      option_b: "",
      option_c: "",
      option_d: "",
      correct_answer: "",
    });

    // Clear success message after 3 seconds
    setTimeout(() => {
      setSuccess(false);
    }, 3000);
  };

  return (
    <div>
      {/* Success Message */}
      {success && (
        <div className="bg-green-100 text-green-800 p-4 rounded-md mb-4 text-center font-semibold">
          Question added successfully!
        </div>
      )}

      {/* Error Messages */}
      {errors.length > 0 && (
        <div className="bg-red-100 text-red-800 p-4 rounded-md mb-4">
          {errors.map((error, index) => (
            <p key={index} className="mb-1">
              {error}
            </p>
          ))}
        </div>
      )}

      {/* Question Form */}
      <div className="bg-blue-50 p-6 rounded-lg border-l-4 border-blue-900 shadow">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="field_id" className="block text-blue-900 font-bold mb-1">
                Field
              </label>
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
              <label htmlFor="difficulty_id" className="block text-blue-900 font-bold mb-1">
                Difficulty Level
              </label>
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

          <div>
            <label htmlFor="question_text" className="block text-blue-900 font-bold mb-1">
              Question
            </label>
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
              <label htmlFor="option_a" className="block text-blue-900 font-bold mb-1">
                Option A
              </label>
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
              <label htmlFor="option_b" className="block text-blue-900 font-bold mb-1">
                Option B
              </label>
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
              <label htmlFor="option_c" className="block text-blue-900 font-bold mb-1">
                Option C
              </label>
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
              <label htmlFor="option_d" className="block text-blue-900 font-bold mb-1">
                Option D
              </label>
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
            <label htmlFor="correct_answer" className="block text-blue-900 font-bold mb-1">
              Correct Answer
            </label>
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

          <button 
            type="submit" 
            className="px-4 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800"
          >
            Add Question
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddQuestionContent;