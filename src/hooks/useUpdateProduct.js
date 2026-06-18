import { useMutation, useQueryClient } from '@tanstack/react-query'

import { updateProduct } from '../api/productApi'
import { productQueryKey } from './useProduct'

export const useUpdateProduct = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateProduct,
    onSuccess: (updatedProduct, variables) => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
      queryClient.invalidateQueries({ queryKey: productQueryKey(variables.id) })
    },
  })
}
