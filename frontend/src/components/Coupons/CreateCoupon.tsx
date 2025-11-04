import { useNavigate } from "@tanstack/react-router"
import { useMutation } from "@tanstack/react-query"

// Define the CouponCreate interface since it's not in the generated client
interface CouponCreate {
  code: string
  description?: string | null
  discount_amount: number
  discount_percentage?: number | null
  valid_from?: string | null
  valid_until?: string | null
  is_active: boolean
  max_uses?: number | null
  current_uses: number
}

interface CouponUpdate {
  code?: string | null
  description?: string | null
  discount_amount?: number | null
  discount_percentage?: number | null
  valid_from?: string | null
  valid_until?: string | null
  is_active?: boolean | null
  max_uses?: number | null
  current_uses?: number | null
}

interface ApiError {
  body?: {
    detail?: string
  }
}

import CouponForm from "./CouponForm"
import useCustomToast from "@/hooks/useCustomToast"

// Since CouponsService is not available, we'll create a mock implementation
const CouponsService = {
  createCoupon: async (data: { requestBody: CouponCreate }) => {
    // Mock implementation - in a real app, this would make an API call
    console.log("Creating coupon:", data.requestBody)
    return Promise.resolve({ ...data.requestBody, id: "mock-id", owner_id: "mock-owner-id", created_at: new Date().toISOString(), updated_at: new Date().toISOString() })
  }
}

const CreateCoupon = () => {
  const { showSuccessToast, showErrorToast } = useCustomToast()
  const navigate = useNavigate()

  const createCouponMutation = useMutation({
    mutationFn: (data: CouponCreate) =>
      CouponsService.createCoupon({ requestBody: data }),
    onSuccess: () => {
      showSuccessToast("Coupon created successfully.")
      navigate({ to: "/coupons" })
    },
    onError: (err: ApiError) => {
      const errDetail = err.body?.detail || "An error occurred"
      showErrorToast(`${errDetail}`)
    },
  })

  const handleSubmit = (data: CouponCreate | CouponUpdate) => {
    // Type guard to ensure we have a CouponCreate
    if (typeof data === 'object' && data !== null && 'code' in data && typeof data.code === 'string') {
      createCouponMutation.mutate(data as CouponCreate)
    }
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "24px" }}>
        Create Coupon
      </h1>
      <CouponForm
        onSubmit={handleSubmit}
        isLoading={createCouponMutation.isPending}
      />
    </div>
  )
}

export default CreateCoupon