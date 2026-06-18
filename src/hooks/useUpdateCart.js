import { useMutation, useQueryClient } from '@tanstack/react-query'

import { updateCart } from '../api/cartApi'
import { cartQueryKey } from './useCart'

export const useUpdateCart = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cartQueryKey })
    },
  })
}
