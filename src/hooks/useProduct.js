import { useQuery } from '@tanstack/react-query'

import { getProduct } from '../api/productApi'

export const productQueryKey = (id) => ['product', String(id)]

export const useProduct = (id) =>
  useQuery({
    queryKey: productQueryKey(id),
    queryFn: () => getProduct(id),
    enabled: Boolean(id),
  })
