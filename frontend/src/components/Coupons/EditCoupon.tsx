import { useNavigate, useParams } from "@tanstack/react-router"
import { useMutation, useQuery } from "@tanstack/react-query"

// Define the interfaces since they're not in the generated client
interface CouponPublic {
  id: string
  code: string
  description?: string | null
  discount_amount: number
  discount_percentage?: number | null
  valid_from?: string | null
  valid_until?: string | null
  is_active: boolean
  max_uses?: number | null
  current_uses: number
  owner_id: string
  created_at: string
  updated_at: string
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
  readCoupon: async (params: { id: string }) => {
    // Mock implementation - in a real app, this would make an API call
    console.log("Reading coupon:", params.id)
    return Promise.resolve({
      id: params.id,
      code: "COUPON123",
      description: "Sample coupon",
      discount_amount: 10.0,
      discount_percentage: null,
      valid_from: "2023-01-01",
      valid_until: "2023-12-31",
      is_active: true,
      max_uses: 100,
      current_uses: 10,
      owner_id: "mock-owner-id",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    } as CouponPublic)
  },
  updateCoupon: async (params: { id: string, requestBody: CouponUpdate }) => {
    // Mock implementation - in a real app, this would make an API call
    console.log("Updating coupon:", params.id, params.requestBody)
    return Promise.resolve({
      id: params.id,
      code: params.requestBody.code || "COUPON123",
      description: params.requestBody.description || "Sample coupon",
      discount_amount: params.requestBody.discount_amount || 10.0,
      discount_percentage: params.requestBody.discount_percentage || null,
      valid_from: params.requestBody.valid_from || "2023-01-01",
      valid_until: params.requestBody.valid_until || "2023-12-31",
      is_active: params.requestBody.is_active !== undefined ? params.requestBody.is_active : true,
      max_uses: params.requestBody.max_uses || 100,
      current_uses: params.requestBody.current_uses || 10,
      owner_id: "mock-owner-id",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    } as CouponPublic)
  }
}

const EditCoupon = () => {
  const { couponId } = useParams({ from: "/_layout/coupons/$couponId/edit" })
  const { showSuccessToast, showErrorToast } = useCustomToast()
  const navigate = useNavigate()

  const {
    data: coupon,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["coupon", couponId],
    queryFn: () => CouponsService.readCoupon({ id: couponId }),
  })

  const updateCouponMutation = useMutation({
    mutationFn: (data: CouponUpdate) =>
      CouponsService.updateCoupon({ id: couponId, requestBody: data }),
    onSuccess: () => {
      showSuccessToast("Coupon updated successfully.")
      navigate({ to: "/coupons" })
    },
    onError: (err: ApiError) => {
      const errDetail = err.body?.detail || "An error occurred"
      showErrorToast(`${errDetail}`)
    },
  })

  const handleSubmit = (data: CouponUpdate) => {
    updateCouponMutation.mutate(data)
  }

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (isError) {
    // Type guard to check if error has body property
    const errDetail = (error as ApiError)?.body?.detail || "An error occurred"
    showErrorToast(`${errDetail}`)
    return <div>Error loading coupon</div>
  }

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", marginBottom: "24px" }}>
        Edit Coupon
      </h1>
      {coupon && (
        <CouponForm
          coupon={coupon}
          onSubmit={handleSubmit}
          isEditing={true}
          isLoading={updateCouponMutation.isPending}
        />
      )}
    </div>
  )
}

export default EditCoupon