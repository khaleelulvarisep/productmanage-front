import { useMutation, useQueryClient } from '@tanstack/react-query'

import { addToCart } from '../api/cartApi'
import { cartQueryKey } from './useCart'

export const useAddToCart = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addToCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cartQueryKey })
    },
  })
}
