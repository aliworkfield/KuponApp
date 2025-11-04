import { FiPlus, FiEdit, FiTrash2 } from "react-icons/fi"
import { format } from "date-fns"

// Define the CouponPublic interface since it's not in the generated client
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

interface CouponListProps {
  coupons: CouponPublic[]
  onCouponDelete: (id: string) => void
}

const CouponList = ({ coupons, onCouponDelete }: CouponListProps) => {
  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this coupon?")) {
      onCouponDelete(id)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount)
  }

  const formatPercentage = (percentage: number | null | undefined) => {
    if (percentage === null || percentage === undefined) return "N/A"
    return `${percentage.toFixed(2)}%`
  }

  const formatDate = (date: string | null | undefined) => {
    if (!date) return "N/A"
    return format(new Date(date), "MMM dd, yyyy")
  }

  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ fontSize: "24px", fontWeight: "bold" }}>
          Coupons
        </h2>
        <button
          onClick={() => {
            // Navigate to create coupon page
            window.location.hash = "/coupons/create"
          }}
          style={{
            backgroundColor: "#007bff",
            color: "white",
            padding: "8px 16px",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <FiPlus />
          Create Coupon
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "12px", borderBottom: "2px solid #eee", width: "15%" }}>Code</th>
              <th style={{ textAlign: "left", padding: "12px", borderBottom: "2px solid #eee", width: "25%" }}>Description</th>
              <th style={{ textAlign: "left", padding: "12px", borderBottom: "2px solid #eee", width: "15%" }}>Discount</th>
              <th style={{ textAlign: "left", padding: "12px", borderBottom: "2px solid #eee", width: "20%" }}>Validity</th>
              <th style={{ textAlign: "left", padding: "12px", borderBottom: "2px solid #eee", width: "10%" }}>Status</th>
              <th style={{ textAlign: "left", padding: "12px", borderBottom: "2px solid #eee", width: "10%" }}>Uses</th>
              <th style={{ textAlign: "left", padding: "12px", borderBottom: "2px solid #eee", width: "15%" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => (
              <tr key={coupon.id}>
                <td style={{ padding: "12px", borderBottom: "1px solid #eee", fontWeight: "bold" }}>{coupon.code}</td>
                <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>{coupon.description || "No description"}</td>
                <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                  {coupon.discount_amount > 0
                    ? formatCurrency(coupon.discount_amount)
                    : formatPercentage(coupon.discount_percentage)}
                </td>
                <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                  {formatDate(coupon.valid_from)} - {formatDate(coupon.valid_until)}
                </td>
                <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                  <span style={{
                    padding: "4px 8px",
                    borderRadius: "4px",
                    backgroundColor: coupon.is_active ? "#d4edda" : "#f8d7da",
                    color: coupon.is_active ? "#155724" : "#721c24",
                  }}>
                    {coupon.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                  {coupon.current_uses} / {coupon.max_uses || "∞"}
                </td>
                <td style={{ padding: "12px", borderBottom: "1px solid #eee" }}>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => {
                        // Navigate to edit coupon page
                        window.location.hash = `/coupons/${coupon.id}/edit`
                      }}
                      style={{
                        padding: "4px 8px",
                        border: "1px solid #007bff",
                        backgroundColor: "white",
                        color: "#007bff",
                        borderRadius: "4px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <FiEdit size={14} />
                      Edit
                    </button>
                    <button
                      style={{
                        padding: "4px 8px",
                        border: "1px solid #dc3545",
                        backgroundColor: "white",
                        color: "#dc3545",
                        borderRadius: "4px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                      onClick={() => handleDelete(coupon.id)}
                    >
                      <FiTrash2 size={14} />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {coupons.length === 0 && (
        <div style={{ textAlign: "center", padding: "32px" }}>
          No coupons found.{" "}
          <a 
            href="#/coupons/create" 
            style={{ color: "#007bff", textDecoration: "underline" }}
          >
            Create your first coupon
          </a>
          .
        </div>
      )}
    </div>
  )
}

export default CouponList