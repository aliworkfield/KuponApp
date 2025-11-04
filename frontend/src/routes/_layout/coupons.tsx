import { useQuery } from "@tanstack/react-query"
import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { FiTag } from "react-icons/fi"
import { z } from "zod"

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

interface CouponsPublic {
  data: CouponPublic[]
  count: number
}

interface ApiError {
  body?: {
    detail?: string
  }
}

import CouponList from "@/components/Coupons/CouponList"
import CreateCoupon from "@/components/Coupons/CreateCoupon"
import useCustomToast from "@/hooks/useCustomToast"

// Since CouponsService is not available, we'll create a mock implementation
const CouponsService = {
  readCoupons: async (params: { skip: number, limit: number }) => {
    // Mock implementation - in a real app, this would make an API call
    console.log("Reading coupons with skip:", params.skip, "limit:", params.limit)
    // Return mock data
    const mockCoupons: CouponPublic[] = [
      {
        id: "1",
        code: "SAVE10",
        description: "Save 10 dollars",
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
      },
      {
        id: "2",
        code: "SAVE20P",
        description: "Save 20 percent",
        discount_amount: 0,
        discount_percentage: 20.0,
        valid_from: "2023-01-01",
        valid_until: "2023-12-31",
        is_active: true,
        max_uses: 50,
        current_uses: 5,
        owner_id: "mock-owner-id",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]
    return Promise.resolve({
      data: mockCoupons,
      count: mockCoupons.length
    } as CouponsPublic)
  },
  deleteCoupon: async (params: { id: string }) => {
    // Mock implementation - in a real app, this would make an API call
    console.log("Deleting coupon:", params.id)
    return Promise.resolve({ message: "Coupon deleted successfully" })
  }
}

const couponsSearchSchema = z.object({
  page: z.number().catch(1),
})

const PER_PAGE = 5

function getCouponsQueryOptions({ page }: { page: number }) {
  return {
    queryFn: () =>
      CouponsService.readCoupons({ skip: (page - 1) * PER_PAGE, limit: PER_PAGE }),
    queryKey: ["coupons", { page }],
  }
}

export const Route = createFileRoute("/_layout/coupons")({
  component: Coupons,
  validateSearch: (search) => couponsSearchSchema.parse(search),
})

function CouponsTable() {
  const navigate = useNavigate({ from: Route.fullPath })
  const { page } = Route.useSearch()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const { data, isLoading } = useQuery({
    ...getCouponsQueryOptions({ page }),
  })

  const setPage = (page: number) =>
    navigate({
      search: (prev: { [key: string]: string }) => ({ ...prev, page }),
    })

  const coupons = data?.data.slice(0, PER_PAGE) ?? []

  const handleDelete = async (id: string) => {
    try {
      await CouponsService.deleteCoupon({ id })
      showSuccessToast("Coupon deleted successfully.")
    } catch (err: any) {
      const errDetail = (err as ApiError)?.body?.detail || "An error occurred"
      showErrorToast(`${errDetail}`)
    }
  }

  if (isLoading) {
    return <div>Loading...</div>
  }

  if (coupons.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px" }}>
        <FiTag size={48} style={{ margin: "0 auto 16px" }} />
        <h3 style={{ fontSize: "20px", fontWeight: "bold", marginBottom: "8px" }}>You don't have any coupons yet</h3>
        <p>Create a new coupon to get started</p>
      </div>
    )
  }

  return (
    <>
      <CouponList coupons={coupons} onCouponDelete={handleDelete} />
      {/* Simple pagination - in a real app, you'd implement proper pagination */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "16px" }}>
        <div style={{ display: "flex", gap: "8px" }}>
          {page > 1 && (
            <button
              onClick={() => setPage(page - 1)}
              style={{
                padding: "8px 12px",
                border: "1px solid #ccc",
                backgroundColor: "white",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Previous
            </button>
          )}
          <span style={{ padding: "8px 12px" }}>Page {page}</span>
          {coupons.length === PER_PAGE && (
            <button
              onClick={() => setPage(page + 1)}
              style={{
                padding: "8px 12px",
                border: "1px solid #ccc",
                backgroundColor: "white",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              Next
            </button>
          )}
        </div>
      </div>
    </>
  )
}

function Coupons() {
  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ fontSize: "24px", fontWeight: "bold", padding: "20px 0" }}>
        Coupons Management
      </h1>
      <CreateCoupon />
      <CouponsTable />
    </div>
  )
}