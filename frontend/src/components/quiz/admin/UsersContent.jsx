import api from "@/services/api";
import React,{useState,useEffect} from "react";

const UsersContent = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)
  const [formData, setFormData] = useState({
    skills: "",
    experience: "",
    field_of_interest: "",
    expertise_level: "",
    bio: "",
    phone: "",
    location: "",
    github_url: "",
    linkedin_url: "",
    website: "",
  })
  const [resume, setResume] = useState(null)

  const [error, setError] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // State for filters
  const [nameFilter, setNameFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [institutionFilter, setInstitutionFilter] = useState("");
  const [universityFilter, setUniversityFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [filters, setFilters] = useState({
    role: "",
    search: "",
  })
  // Filtered users
  const [filteredUsers, setFilteredUsers] = useState(users);


  useEffect(() => {
      fetchUsers()
    }, [currentPage, filters])
  
    const fetchUsers = async () => {
      try {
        setLoading(true)
        const queryParams = new URLSearchParams({
          page: currentPage,
          ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== "")),
        })
        console.log(queryParams.toString())
        const response = await api.get(`/admin/users?${queryParams}`)
        console.log("response",response)
        setUsers(response.data.users || [])
        setTotalPages(response.data.last_page || 1)
        setError("")
      } catch (err) {
        console.error("Error fetching users:", err)
        setError("Failed to load users. Please try again later.")
      } finally {
        setLoading(false)
      }
    }

  // Apply filters
  useEffect(() => {
    const filteredUsers = users.filter((user) => {
      return (  
        (nameFilter === "" || user.name.toLowerCase().includes(nameFilter.toLowerCase())) &&
        (emailFilter === "" || user.email.toLowerCase().includes(emailFilter.toLowerCase())) &&
        (institutionFilter === "" || user.institution.toLowerCase().includes(institutionFilter.toLowerCase())) &&
        (universityFilter === "" || user.university.toLowerCase().includes(universityFilter.toLowerCase())) &&
        (roleFilter === "" || (roleFilter === "Admin" && user.is_admin) || (roleFilter === "User" && !user.is_admin))
      );
    });

    setFilteredUsers(filteredUsers);
  }, [nameFilter, emailFilter, institutionFilter, universityFilter, roleFilter]);

  return (
    <div>
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <div>
          <input
            placeholder="Filter by Name"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
            className="w-full p-2 border rounded-md"
          />
        </div>

        <div>
          <input
            placeholder="Filter by Email"
            value={emailFilter}
            onChange={(e) => setEmailFilter(e.target.value)}
            className="w-full p-2 border rounded-md"
          />
        </div>

        <div>
          <input
            placeholder="Filter by Institution"
            value={institutionFilter}
            onChange={(e) => setInstitutionFilter(e.target.value)}
            className="w-full p-2 border rounded-md"
          />
        </div>

        <div>
          <input
            placeholder="Filter by University"
            value={universityFilter}
            onChange={(e) => setUniversityFilter(e.target.value)}
            className="w-full p-2 border rounded-md"
          />
        </div>

        <div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full p-2 border rounded-md"
          >
            <option value="">Filter by Role</option>
            <option value="Admin">Admin</option>
            <option value="User">User</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-blue-900 text-white">
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Phone</th>
              <th className="p-3 text-left">Institution</th>
              <th className="p-3 text-left">University</th>
              <th className="p-3 text-left">USN</th>
              <th className="p-3 text-left">GitHub</th>
              <th className="p-3 text-left">LinkedIn</th>
              <th className="p-3 text-left">Resume</th>
              <th className="p-3 text-left">Role</th>
              <th className="p-3 text-left">Registered On</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan={12} className="p-4 text-center text-gray-500">
                  No users found
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{user.id}</td>
                  <td className="p-3">{user.name}</td>
                  <td className="p-3">{user.email}</td>
                  <td className="p-3">{user.phone}</td>
                  <td className="p-3">{user.institution}</td>
                  <td className="p-3">{user.university}</td>
                  <td className="p-3">{user.usn}</td>
                  <td className="p-3">
                    {user.github ? (
                      <a
                        href={user.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-900 text-white rounded"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                          <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                        </svg>
                        View
                      </a>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="p-3">
                    {user.linkedin ? (
                      <a
                        href={user.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-900 text-white rounded"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                          <path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                        </svg>
                        View
                      </a>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="p-3">
                    {user.resume_path ? (
                      <a
                        href={`/uploads/${user.resume_path}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-900 text-white rounded"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                        Download
                      </a>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className={`font-semibold ${user.is_admin ? "text-blue-900" : "text-gray-600"}`}>
                      {user.is_admin ? "Admin" : "User"}
                    </span>
                  </td>
                  <td className="p-3">{new Date(user.registration_date).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersContent;