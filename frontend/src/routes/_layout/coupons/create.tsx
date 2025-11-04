import { Container, Heading } from "@chakra-ui/react"
import { createFileRoute } from "@tanstack/react-router"

import CreateCoupon from "@/components/Coupons/CreateCoupon"

export const Route = createFileRoute("/_layout/coupons/create")({
  component: CreateCouponRoute,
})

function CreateCouponRoute() {
  return (
    <Container maxW="full">
      <Heading size="lg" pt={12} mb={6}>
        Create Coupon
      </Heading>
      <CreateCoupon />
    </Container>
  )
}