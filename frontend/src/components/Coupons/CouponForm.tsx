import { type SubmitHandler, useForm } from "react-hook-form"

// We'll define the types directly since they're not in the generated client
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

interface CouponFormProps {
  coupon?: CouponCreate | null
  onSubmit: (data: CouponCreate | CouponUpdate) => void
  isEditing?: boolean
  isLoading?: boolean
}

const CouponForm = ({ coupon, onSubmit, isEditing = false, isLoading = false }: CouponFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm<CouponCreate>({
    defaultValues: {
      code: coupon?.code || "",
      description: coupon?.description || "",
      discount_amount: coupon?.discount_amount || 0,
      discount_percentage: coupon?.discount_percentage || null,
      valid_from: coupon?.valid_from || null,
      valid_until: coupon?.valid_until || null,
      is_active: coupon?.is_active ?? true,
      max_uses: coupon?.max_uses || null,
      current_uses: coupon?.current_uses || 0,
    },
  })

  const discountType = watch("discount_amount") > 0 ? "amount" : "percentage"

  const handleFormSubmit: SubmitHandler<CouponCreate> = (data) => {
    // Format the data before submitting
    const formattedData = {
      ...data,
      discount_percentage: data.discount_amount > 0 ? null : data.discount_percentage,
      discount_amount: data.discount_amount > 0 ? data.discount_amount : 0,
    }
    
    onSubmit(formattedData)
  }

  return (
    <div style={{ maxWidth: "600px" }}>
      <form onSubmit={handleSubmit(handleFormSubmit)}>
        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
            Coupon Code
          </label>
          <input
            {...register("code", {
              required: "Coupon code is required",
              maxLength: {
                value: 50,
                message: "Coupon code must be less than 50 characters",
              },
            })}
            placeholder="Enter coupon code"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px",
            }}
          />
          {errors.code && <div style={{ color: "red", fontSize: "14px" }}>{errors.code.message}</div>}
        </div>

        <div style={{ marginBottom: "16px" }}>
          <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
            Description
          </label>
          <textarea
            {...register("description", {
              maxLength: {
                value: 255,
                message: "Description must be less than 255 characters",
              },
            })}
            placeholder="Enter coupon description"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              minHeight: "80px",
            }}
          />
          {errors.description && (
            <div style={{ color: "red", fontSize: "14px" }}>{errors.description.message}</div>
          )}
        </div>

        <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
              Discount Type
            </label>
            <select
              value={discountType}
              onChange={() => {
                // This is a UI-only field, we'll handle the logic in the submit
              }}
              style={{
                width: "100%",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "4px",
              }}
            >
              <option value="amount">Fixed Amount</option>
              <option value="percentage">Percentage</option>
            </select>
          </div>

          {discountType === "amount" ? (
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
                Discount Amount ($)
              </label>
              <input
                type="number"
                {...register("discount_amount", {
                  required: "Discount amount is required",
                  min: { value: 0.01, message: "Discount amount must be greater than 0" },
                  valueAsNumber: true,
                })}
                placeholder="0.00"
                step="0.01"
                min="0"
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
              {errors.discount_amount && (
                <div style={{ color: "red", fontSize: "14px" }}>{errors.discount_amount.message}</div>
              )}
            </div>
          ) : (
            <div style={{ flex: 1 }}>
              <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
                Discount Percentage (%)
              </label>
              <input
                type="number"
                {...register("discount_percentage", {
                  required: "Discount percentage is required",
                  min: { value: 0.01, message: "Discount percentage must be greater than 0" },
                  max: { value: 100, message: "Discount percentage cannot exceed 100" },
                  valueAsNumber: true,
                })}
                placeholder="0.00"
                step="0.01"
                min="0"
                max="100"
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
              {errors.discount_percentage && (
                <div style={{ color: "red", fontSize: "14px" }}>{errors.discount_percentage.message}</div>
              )}
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
              Valid From
            </label>
            <input
              type="date"
              {...register("valid_from")}
              style={{
                width: "100%",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "4px",
              }}
            />
            {errors.valid_from && (
              <div style={{ color: "red", fontSize: "14px" }}>{errors.valid_from.message}</div>
            )}
          </div>

          <div style={{ flex: 1 }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
              Valid Until
            </label>
            <input
              type="date"
              {...register("valid_until")}
              style={{
                width: "100%",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "4px",
              }}
            />
            {errors.valid_until && (
              <div style={{ color: "red", fontSize: "14px" }}>{errors.valid_until.message}</div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: "block", fontWeight: "bold", marginBottom: "4px" }}>
              Maximum Uses (optional)
            </label>
            <input
              type="number"
              {...register("max_uses", {
                valueAsNumber: true,
                min: { value: 0, message: "Maximum uses cannot be negative" },
              })}
              placeholder="Unlimited"
              min="0"
              style={{
                width: "100%",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "4px",
              }}
            />
            {errors.max_uses && (
              <div style={{ color: "red", fontSize: "14px" }}>{errors.max_uses.message}</div>
            )}
          </div>

          <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
            <label style={{ fontWeight: "bold", marginRight: "8px" }}>
              Active
            </label>
            <input
              type="checkbox"
              {...register("is_active")}
              defaultChecked={coupon?.is_active ?? true}
            />
          </div>
        </div>

        <div style={{ marginTop: "24px" }}>
          <button
            type="submit"
            disabled={isSubmitting || isLoading}
            style={{
              backgroundColor: "#007bff",
              color: "white",
              padding: "10px 20px",
              border: "none",
              borderRadius: "4px",
              cursor: (isSubmitting || isLoading) ? "not-allowed" : "pointer",
              opacity: (isSubmitting || isLoading) ? 0.6 : 1,
            }}
          >
            {isEditing ? "Update Coupon" : "Create Coupon"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CouponForm