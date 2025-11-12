import React, {useState,useEffect} from "react";
import SmtpModal from "./SmtpModel";
import EmailModal from "./EmailModel";
import ResultsModal from "./ResultsModel";

const ResultsContent = () => {
  // State for filters
  const [fieldFilter, setFieldFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // State for selection
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  // State for modals
  const [showResultsModal, setShowResultsModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showSmtpModal, setShowSmtpModal] = useState(false);
  const [currentAttemptId, setCurrentAttemptId] = useState(null);

  // Mock data for demonstration
const mockResults = [
  {
    id: "1",
    name: "John Doe",
    email: "john@example.com",
    field: "Computer Science",
    difficulty: "Intermediate",
    score: 8,
    total: 10,
    date: "2023-03-15",
    is_valid: true,
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@example.com",
    field: "Data Science",
    difficulty: "Advanced",
    score: 7,
    total: 10,
    date: "2023-03-14",
    is_valid: true,
  },
  {
    id: "3",
    name: "Bob Johnson",
    email: "bob@example.com",
    field: "Web Development",
    difficulty: "Beginner",
    score: 5,
    total: 10,
    date: "2023-03-13",
    is_valid: false,
  },
  {
    id: "4",
    name: "Alice Brown",
    email: "alice@example.com",
    field: "Computer Science",
    difficulty: "Intermediate",
    score: 9,
    total: 10,
    date: "2023-03-12",
    is_valid: true,
  },
  {
    id: "5",
    name: "Charlie Wilson",
    email: "charlie@example.com",
    field: "Data Science",
    difficulty: "Beginner",
    score: 6,
    total: 10,
    date: "2023-03-11",
    is_valid: true,
  },
];

const mockTemplates = [
  {
    id: "1",
    name: "Quiz Results Template",
    subject: "Your Quiz Results",
    content:
      "<p>Hello {name},</p><p>You scored {score} out of {total} in the {field} quiz ({difficulty} level).</p><p>Congratulations!</p>",
  },
  {
    id: "2",
    name: "Certificate Template",
    subject: "Your Certificate",
    content: "<p>Hello {name},</p><p>Attached is your certificate for completing the {field} quiz.</p>",
  },
];

// Mock SMTP config
const mockSmtpConfig = {
  host: "smtp.example.com",
  port: "587",
  username: "user@example.com",
  password: "password123",
  from_email: "noreply@example.com",
  from_name: "Quiz System",
  encryption: "tls",
};

  // Filtered results
  const [filteredResults, setFilteredResults] = useState(mockResults);

  

  // Apply filters
  useEffect(() => {
    const results = mockResults.filter((result) => {
      return (
        (fieldFilter === "" || result.field.toLowerCase().includes(fieldFilter.toLowerCase())) &&
        (difficultyFilter === "" || result.difficulty.toLowerCase().includes(difficultyFilter.toLowerCase())) &&
        (nameFilter === "" || result.name.toLowerCase().includes(nameFilter.toLowerCase())) &&
        (dateFilter === "" || result.date === dateFilter) &&
        (statusFilter === "" ||
          (statusFilter === "Valid" && result.is_valid) ||
          (statusFilter === "Invalid" && !result.is_valid))
      );
    });

    setFilteredResults(results);
    setCurrentPage(1);
    setSelectedStudents([]);
    setSelectAll(false);
  }, [fieldFilter, difficultyFilter, nameFilter, dateFilter, statusFilter]);

  // Handle select all
  useEffect(() => {
    if (selectAll) {
      const visibleResults = getCurrentPageResults();
      setSelectedStudents(visibleResults);
    } else {
      setSelectedStudents([]);
    }
  }, [selectAll]);

  // Get current page results
  const getCurrentPageResults = () => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return filteredResults.slice(startIndex, endIndex);
  };

  // Total pages
  const totalPages = Math.ceil(filteredResults.length / rowsPerPage);

  // Handle student selection
  const handleStudentSelection = (student, isSelected) => {
    if (isSelected) {
      setSelectedStudents((prev) => [...prev, student]);
    } else {
      setSelectedStudents((prev) => prev.filter((s) => s.id !== student.id));
    }
  };

  // Check if a student is selected
  const isStudentSelected = (studentId) => {
    return selectedStudents.some((student) => student.id === studentId);
  };

  // View attempt details
  const viewAttemptDetails = (attemptId) => {
    setCurrentAttemptId(attemptId);
    setShowResultsModal(true);
  };

  // Export to Excel
  const exportToExcel = () => {
    // In a real app, this would generate and download an Excel file
    alert("Export to Excel functionality would be implemented here");
  };

  // Pagination controls
  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pageNumbers = [];
    const maxVisibleButtons = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisibleButtons / 2));
    const endPage = Math.min(totalPages, startPage + maxVisibleButtons - 1);

    if (endPage - startPage + 1 < maxVisibleButtons && startPage > 1) {
      startPage = Math.max(1, endPage - maxVisibleButtons + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="flex items-center justify-between mt-4">
        <div>
          Showing {(currentPage - 1) * rowsPerPage + 1} to {Math.min(currentPage * rowsPerPage, filteredResults.length)}{" "}
          of {filteredResults.length} entries
        </div>
        <div className="flex gap-1">
          <button
            className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </button>

          {startPage > 1 && (
            <>
              <button 
                className={`px-3 py-1 border rounded text-sm ${currentPage === 1 ? 'bg-blue-600 text-white' : ''}`}
                onClick={() => setCurrentPage(1)}
              >
                1
              </button>
              {startPage > 2 && (
                <button className="px-3 py-1 border rounded text-sm" disabled>
                  ...
                </button>
              )}
            </>
          )}

          {pageNumbers.map((number) => (
            <button
              key={number}
              className={`px-3 py-1 border rounded text-sm ${currentPage === number ? 'bg-blue-600 text-white' : ''}`}
              onClick={() => setCurrentPage(number)}
            >
              {number}
            </button>
          ))}

          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && (
                <button className="px-3 py-1 border rounded text-sm" disabled>
                  ...
                </button>
              )}
              <button
                className={`px-3 py-1 border rounded text-sm ${currentPage === totalPages ? 'bg-blue-600 text-white' : ''}`}
                onClick={() => setCurrentPage(totalPages)}
              >
                {totalPages}
              </button>
            </>
          )}

          <button
            className="px-3 py-1 border rounded text-sm disabled:opacity-50"
            onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div>
      {/* Filter Section */}
      <div className="bg-white p-4 rounded-lg shadow mb-4">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
          <div>
            <label htmlFor="fieldFilter" className="block text-sm font-medium text-gray-700 mb-1">Field</label>
            <select
              id="fieldFilter"
              value={fieldFilter}
              onChange={(e) => setFieldFilter(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="">All Fields</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Data Science">Data Science</option>
              <option value="Web Development">Web Development</option>
            </select>
          </div>

          <div>
            <label htmlFor="difficultyFilter" className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <select
              id="difficultyFilter"
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="">All Difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div>
            <label htmlFor="nameFilter" className="block text-sm font-medium text-gray-700 mb-1">Student Name</label>
            <input
              id="nameFilter"
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              placeholder="Filter by name"
              className="w-full p-2 border rounded-md"
            />
          </div>

          <div>
            <label htmlFor="dateFilter" className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input 
              id="dateFilter" 
              type="date" 
              value={dateFilter} 
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full p-2 border rounded-md"
            />
          </div>

          <div>
            <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="">All Status</option>
              <option value="Valid">Valid</option>
              <option value="Invalid">Invalid</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap justify-between items-center">
          <div className="flex items-center gap-2 mb-2 sm:mb-0">
            <label htmlFor="rowsPerPage" className="text-sm font-medium text-gray-700">Show</label>
            <select
              id="rowsPerPage"
              value={rowsPerPage.toString()}
              onChange={(e) => setRowsPerPage(Number(e.target.value))}
              className="p-1 border rounded-md w-20"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
            <span className="text-sm text-gray-700">entries</span>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="selectionMode"
                checked={selectionMode}
                onChange={(e) => setSelectionMode(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="selectionMode" className="text-sm font-medium text-gray-700">Selection Mode</label>
            </div>

            <button 
              onClick={exportToExcel} 
              className="px-3 py-1 border rounded-md text-sm flex items-center gap-1 hover:bg-gray-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              Export
            </button>

            <button
              onClick={() => setShowEmailModal(true)}
              disabled={selectedStudents.length === 0}
              className={`px-3 py-1 border rounded-md text-sm flex items-center gap-1 hover:bg-gray-50 ${
                selectedStudents.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
              </svg>
              Email
            </button>

            <button
              onClick={() => setShowSmtpModal(true)}
              className="px-3 py-1 border rounded-md text-sm flex items-center gap-1 hover:bg-gray-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
              </svg>
              SMTP Config
            </button>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-900 text-white">
              {selectionMode && (
                <th className="p-3 text-left">
                  <input 
                    type="checkbox" 
                    checked={selectAll} 
                    onChange={(e) => setSelectAll(e.target.checked)} 
                    id="selectAll"
                    className="rounded"
                  />
                </th>
              )}
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Student</th>
              <th className="p-3 text-left">Field</th>
              <th className="p-3 text-left">Difficulty</th>
              <th className="p-3 text-left">Score</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Date</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {getCurrentPageResults().map((result) => (
              <tr
                key={result.id}
                className="border-b hover:bg-gray-50"
                data-student-name={result.name}
                data-student-email={result.email}
                data-student-field={result.field}
                data-student-difficulty={result.difficulty}
                data-student-score={result.score}
                data-student-total={result.total}
              >
                {selectionMode && (
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={isStudentSelected(result.id)}
                      onChange={(e) => handleStudentSelection(result, e.target.checked)}
                      id={`student-${result.id}`}
                      className="rounded"
                    />
                  </td>
                )}
                <td className="p-3">{result.id}</td>
                <td className="p-3">{result.name}</td>
                <td className="p-3">{result.field}</td>
                <td className="p-3">{result.difficulty}</td>
                <td className="p-3">
                  {result.score}/{result.total} ({((result.score / result.total) * 100).toFixed(1)}%)
                </td>
                <td className="p-3">
                  {result.is_valid ? (
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                      Valid
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-semibold">
                      Invalid
                    </span>
                  )}
                </td>
                <td className="p-3">{result.date}</td>
                <td className="p-3">
                  <button
                    onClick={() => viewAttemptDetails(result.id)}
                    className="px-3 py-1 border rounded-md text-sm flex items-center gap-1 hover:bg-gray-50"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                    View
                  </button>
                </td>
              </tr>
            ))}

            {filteredResults.length === 0 && (
              <tr>
                <td colSpan={selectionMode ? 9 : 8} className="p-4 text-center text-gray-500">
                  No results found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {renderPagination()}

      {/* Modals */}
      {showResultsModal && (
        <ResultsModal 
          isOpen={showResultsModal} 
          onClose={() => setShowResultsModal(false)} 
          attemptId={currentAttemptId} 
        />
      )}

      {showEmailModal && (
        <EmailModal 
          isOpen={showEmailModal} 
          onClose={() => setShowEmailModal(false)} 
          recipients={selectedStudents} 
        />
      )}

      {showSmtpModal && (
        <SmtpModal 
          isOpen={showSmtpModal} 
          onClose={() => setShowSmtpModal(false)} 
        />
      )}
    </div>
  );
};

export default ResultsContent;