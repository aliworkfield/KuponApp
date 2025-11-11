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
import useCustomToast from "@/hooks/useCustomToast"

const isLoggedIn = () => {
  return localStorage.getItem("access_token") !== null
}

const useAuth = () => {
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { showErrorToast } = useCustomToast()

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
      const errDetail = (err.body as any)?.detail
      let errorMessage = errDetail || "Something went wrong."
      if (Array.isArray(errDetail) && errDetail.length > 0) {
        errorMessage = errDetail[0].msg
      }
      showErrorToast(errorMessage)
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
      queryClient.invalidateQueries({ queryKey: ["currentUser"] })
      navigate({ to: "/" })
    },
    onError: (err: ApiError) => {
      const errDetail = (err.body as any)?.detail
      let errorMessage = errDetail || "Something went wrong."
      if (Array.isArray(errDetail) && errDetail.length > 0) {
        errorMessage = errDetail[0].msg
      }
      showErrorToast(errorMessage)
      setError(errorMessage)
    },
  })

  // ✅ Windows Authentication (backend: /api/v1/login/window)
  const loginWithWindowsAuth = async () => {
  try {
    const response = await fetch("/api/v1/login/window", {
      method: "GET",
      credentials: "include",
    })

    const tokenData = await response.json() // parse once

    if (!response.ok) {
      throw new Error(tokenData.detail || "Windows authentication failed")
    }

    if (!tokenData.access_token) {
      throw new Error("Invalid token response")
    }

    localStorage.setItem("access_token", tokenData.access_token)
    await queryClient.invalidateQueries({ queryKey: ["currentUser"] })
    navigate({ to: "/" })
    return true
  } catch (err: any) {
    console.error("Windows authentication error:", err)
    const errorMessage = err.message || "Windows authentication failed"
    showErrorToast(errorMessage)
    setError(errorMessage)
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
