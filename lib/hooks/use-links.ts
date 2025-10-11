import useSWR from "swr"
import type { Link } from "../types"

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useLinks(collectionId?: string | null) {
  const url = collectionId && collectionId !== "all" ? `/api/links?collectionId=${collectionId}` : "/api/links"

  const { data, error, isLoading, mutate } = useSWR<Link[]>(url, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
  })

  return {
    links: data || [],
    isLoading,
    isError: error,
    mutate,
  }
}
