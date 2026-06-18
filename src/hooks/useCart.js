import { useQuery } from '@tanstack/react-query'

import { getCart } from '../api/cartApi'

export const cartQueryKey = ['cart']

export const useCart = () =>
  useQuery({
    queryKey: cartQueryKey,
    queryFn: getCart,
  })
