import { useAuth } from "@/contexts/AuthContext"
import { Navigate } from "react-router-dom"

interface ProtectedRouteProps {
  children: React.ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  console.log('ProtectedRoute: Checking authentication');
  const { isAuthenticated, loading } = useAuth()
  
  console.log('ProtectedRoute: Auth state:', { isAuthenticated, loading });

  if (loading) {
    console.log('ProtectedRoute: Still loading, showing spinner');
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    console.log('ProtectedRoute: Not authenticated, redirecting to login');
    return <Navigate to="/login" replace />
  }

  console.log('ProtectedRoute: Authenticated, rendering children');
  return <>{children}</>
}