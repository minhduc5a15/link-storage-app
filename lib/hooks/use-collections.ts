import useSWR from "swr"
import type { Collection } from "../types"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useCollections() {
  const { data, error, isLoading, mutate } = useSWR<Collection[]>("/api/collections", fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })

  return {
    collections: data || [],
    isLoading,
    isError: error,
    mutate,
  }
}
