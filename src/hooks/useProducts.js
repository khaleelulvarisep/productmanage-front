import { useQuery } from '@tanstack/react-query'

import { getProducts } from '../api/productApi'

export const productsQueryKey = (search = '') => ['products', search]

export const useProducts = (search = '') =>
  useQuery({
    queryKey: productsQueryKey(search),
    queryFn: () => getProducts({ search }),
  })
