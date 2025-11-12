import { Navigate } from "react-router-dom"
import { AuthContext } from "../contexts/AuthContext"
import { useContext } from "react"

const AdminRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext)

  if (loading) {
    return <div>Loading...</div>
  }

//   if (!user || !user.isAdmin) {
//     return <Navigate to="/dashboard" replace />
//   }

  return children
}

export default AdminRoute

