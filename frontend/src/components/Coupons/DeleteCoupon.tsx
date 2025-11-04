import {
  Button,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
} from "@chakra-ui/react"
import { useMutation, useQueryClient } from "@tanstack/react-query"

import type { ApiError } from "@/client"
import useCustomToast from "@/hooks/useCustomToast"
import { CouponsService } from "@/client"

interface DeleteCouponProps {
  id: string
  isOpen: boolean
  onClose: () => void
}

const DeleteCoupon = ({ id, isOpen, onClose }: DeleteCouponProps) => {
  const queryClient = useQueryClient()
  const showToast = useCustomToast()

  const deleteCouponMutation = useMutation({
    mutationFn: () => CouponsService.deleteCoupon({ id }),
    onSuccess: () => {
      showToast("Success!", "Coupon deleted successfully.", "success")
      queryClient.invalidateQueries({ queryKey: ["coupons"] })
      onClose()
    },
    onError: (err: ApiError) => {
      const errDetail = err.body?.detail || "An error occurred"
      showToast("Something went wrong.", `${errDetail}`, "error")
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["coupons"] })
    },
  })

  const onSubmit = async () => {
    deleteCouponMutation.mutate()
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        size={{ base: "sm", md: "md" }}
        isCentered
      >
        <ModalOverlay />
        <ModalContent as="form">
          <ModalHeader>Delete Coupon</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              Are you sure you want to delete this coupon? This action cannot be
              undone.
            </Text>
          </ModalBody>
          <ModalFooter gap={3}>
            <Button variant="primary" onClick={onSubmit} isLoading={deleteCouponMutation.isPending}>
              Delete
            </Button>
            <Button variant="ghost" onClick={onClose} isDisabled={deleteCouponMutation.isPending}>
              Cancel
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  )
}

export default DeleteCoupon