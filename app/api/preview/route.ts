import { type NextRequest, NextResponse } from "next/server"
import type { LinkPreview } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    // Validate URL format
    try {
      new URL(url)
    } catch {
      return NextResponse.json({ error: "Invalid URL format" }, { status: 400 })
    }

    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)",
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const html = await response.text()

    // Extract meta tags using regex (simple approach)
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    const descriptionMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i)
    const imageMatch = html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)
    const faviconMatch = html.match(/<link[^>]*rel=["'](?:icon|shortcut icon)["'][^>]*href=["']([^"']+)["']/i)

    const preview: LinkPreview = {
      url,
      title: titleMatch ? titleMatch[1].trim() : new URL(url).hostname,
      description: descriptionMatch ? descriptionMatch[1].trim() : undefined,
      image: imageMatch ? imageMatch[1] : undefined,
      favicon: faviconMatch ? faviconMatch[1] : undefined,
    }

    // Make favicon URL absolute if it's relative
    if (preview.favicon && !preview.favicon.startsWith("http")) {
      const baseUrl = new URL(url)
      preview.favicon = new URL(preview.favicon, baseUrl.origin).href
    }

    // Make image URL absolute if it's relative
    if (preview.image && !preview.image.startsWith("http")) {
      const baseUrl = new URL(url)
      preview.image = new URL(preview.image, baseUrl.origin).href
    }

    return NextResponse.json(preview)
  } catch (error) {
    console.error("Error fetching preview:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch preview",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
