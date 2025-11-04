import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"

import {
  type Body_login_login_access_token as AccessToken,
  type ApiError,
  LoginService,
  type UserPublic,
  type UserRegister,
  UsersService,
} from "@/client"
import { handleError } from "@/utils"

const isLoggedIn = () => {
  return localStorage.getItem("access_token") !== null
}

const useAuth = () => {
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: user } = useQuery<UserPublic | null, Error>({
    queryKey: ["currentUser"],
    queryFn: UsersService.readUserMe,
    enabled: isLoggedIn(),
  })

  const signUpMutation = useMutation({
    mutationFn: (data: UserRegister) =>
      UsersService.registerUser({ requestBody: data }),

    onSuccess: () => {
      navigate({ to: "/login" })
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })

  const login = async (data: AccessToken) => {
    const response = await LoginService.loginAccessToken({
      formData: data,
    })
    localStorage.setItem("access_token", response.access_token)
  }

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: () => {
      navigate({ to: "/" })
    },
    onError: (err: ApiError) => {
      handleError(err)
    },
  })

  // Windows Authentication
  const loginWithWindowsAuth = async () => {
    try {
      // For development, we can simulate Windows Auth with a custom header
      // In production, this would be handled by the server with proper Kerberos/NTLM
      const response = await fetch("/api/v1/login/windows-auth", {
        method: "GET",
        headers: {
          "X-Windows-User": "devuser@example.com", // This would be set by the server in production
        },
      })
      
      if (response.ok) {
        const tokenData = await response.json()
        localStorage.setItem("access_token", tokenData.access_token)
        // Refresh the user data
        queryClient.invalidateQueries({ queryKey: ["currentUser"] })
        navigate({ to: "/" })
        return true
      } else {
        throw new Error("Windows authentication failed")
      }
    } catch (err) {
      console.error("Windows authentication error:", err)
      setError("Windows authentication failed")
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem("access_token")
    navigate({ to: "/login" })
  }

  return {
    signUpMutation,
    loginMutation,
    loginWithWindowsAuth,
    logout,
    user,
    error,
    resetError: () => setError(null),
  }
}

export { isLoggedIn }
export default useAuth