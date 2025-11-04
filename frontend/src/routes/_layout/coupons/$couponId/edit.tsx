import { Container, Heading } from "@chakra-ui/react"
import { createFileRoute } from "@tanstack/react-router"

import EditCoupon from "@/components/Coupons/EditCoupon"

export const Route = createFileRoute("/_layout/coupons/$couponId/edit")({
  component: EditCouponRoute,
})

function EditCouponRoute() {
  return (
    <Container maxW="full">
      <Heading size="lg" pt={12} mb={6}>
        Edit Coupon
      </Heading>
      <EditCoupon />
    </Container>
  )
}