import { useMutation, useQueryClient } from '@tanstack/react-query'

import { removeFromCart } from '../api/cartApi'
import { cartQueryKey } from './useCart'

export const useRemoveFromCart = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: removeFromCart,
    onMutate: async ({ product_id }) => {
      await queryClient.cancelQueries({ queryKey: cartQueryKey })
      const previousCart = queryClient.getQueryData(cartQueryKey)

      if (previousCart?.items) {
        const nextItems = previousCart.items.filter((item) => item.product.id !== product_id)
        const nextGrandTotal = nextItems.reduce(
          (total, item) => total + Number(item.subtotal || 0),
          0,
        )

        queryClient.setQueryData(cartQueryKey, {
          ...previousCart,
          items: nextItems,
          grand_total: nextGrandTotal.toFixed(2),
        })
      }

      return { previousCart }
    },
    onError: (_error, _variables, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(cartQueryKey, context.previousCart)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: cartQueryKey })
    },
  })
}
