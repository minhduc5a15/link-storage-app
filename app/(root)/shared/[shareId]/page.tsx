"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { ExternalLink, Heart, Calendar, Tag, Pin, BarChart3, Share2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import type { Link as LinkType, Collection } from "@/lib/types"

interface SharedData {
  collection: Collection
  links: LinkType[]
}

export default function SharedCollectionPage() {
  const params = useParams()
  const shareId = params.shareId as string
  const [data, setData] = useState<SharedData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchSharedCollection = async () => {
      try {
        const response = await fetch(`/api/shared/${shareId}`)
        if (response.ok) {
          const sharedData = await response.json()
          setData(sharedData)
        } else if (response.status === 404) {
          setError("This shared collection was not found or is no longer public.")
        } else {
          setError("Failed to load the shared collection.")
        }
      } catch (error) {
        console.error("Error fetching shared collection:", error)
        setError("Failed to load the shared collection.")
      } finally {
        setIsLoading(false)
      }
    }

    if (shareId) {
      fetchSharedCollection()
    }
  }, [shareId])

  const handleLinkClick = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer")
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${data?.collection.name} - Shared Link Collection`,
          text: data?.collection.description || `Check out this collection of ${data?.links.length} links`,
          url: window.location.href,
        })
      } catch (error) {
        // Fallback to clipboard
        navigator.clipboard.writeText(window.location.href)
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(window.location.href)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading shared collection...</p>
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Collection Not Found</h1>
          <p className="text-muted-foreground mb-6">
            {error || "This shared collection doesn't exist or is no longer available."}
          </p>
          <Button asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go to Homepage
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="h-6 w-6 rounded-full" style={{ backgroundColor: data.collection.color }} />
            <h1 className="text-4xl font-bold text-balance">{data.collection.name}</h1>
          </div>
          {data.collection.description && (
            <p className="text-muted-foreground text-lg mb-4">{data.collection.description}</p>
          )}
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Created {new Date(data.collection.createdAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Tag className="h-4 w-4" />
              {data.links.length} links
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-center gap-4 mb-8">
          <Button onClick={handleShare} variant="outline">
            <Share2 className="h-4 w-4 mr-2" />
            Share Collection
          </Button>
          <Button asChild>
            <Link href="/">Create Your Own</Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{data.links.length}</div>
              <div className="text-sm text-muted-foreground">Total Links</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{data.links.filter((link) => link.isPinned).length}</div>
              <div className="text-sm text-muted-foreground">Pinned</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">
                {new Set(data.links.flatMap((link) => link.tags || [])).size}
              </div>
              <div className="text-sm text-muted-foreground">Tags</div>
            </CardContent>
          </Card>
        </div>

        {/* Links */}
        {data.links.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Links Yet</h3>
              <p className="text-muted-foreground">This collection doesn't have any links yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.links.map((link) => (
              <Card
                key={link._id!.toString()}
                className={`group hover:shadow-lg cursor-pointer transition-all duration-200 hover:scale-[1.02] ${
                  link.isPinned ? "ring-1 ring-primary/30" : ""
                }`}
                onClick={() => handleLinkClick(link.url)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {link.favicon && (
                        <img
                          src={link.favicon || "/placeholder.svg"}
                          alt=""
                          className="w-4 h-4 rounded-sm shrink-0"
                          onError={(e) => {
                            e.currentTarget.style.display = "none"
                          }}
                        />
                      )}
                      <CardTitle className="text-sm font-medium truncate flex items-center gap-1">
                        {link.isPinned && <Pin className="h-3 w-3 text-primary" />}
                        {link.title}
                      </CardTitle>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleLinkClick(link.url)
                      }}
                    >
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </div>
                  {link.description && (
                    <CardDescription className="text-xs line-clamp-2 ml-6">{link.description}</CardDescription>
                  )}
                </CardHeader>

                <CardContent className="pt-0">
                  {link.image && (
                    <div className="mb-3 rounded-md overflow-hidden">
                      <img
                        src={link.image || "/placeholder.png"}
                        alt={link.title}
                        className="w-full h-32 object-cover hover:scale-105 transition-transform duration-200"
                        onError={(e) => {
                          e.currentTarget.parentElement!.style.display = "none"
                        }}
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs text-muted-foreground truncate flex-1">{new URL(link.url).hostname}</div>
                  </div>

                  {(link.clickCount || 0) > 0 && (
                    <div className="flex items-center gap-1 mb-2 text-xs text-muted-foreground">
                      <BarChart3 className="h-3 w-3" />
                      {link.clickCount} clicks
                    </div>
                  )}

                  {link.tags && link.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {link.tags.slice(0, 4).map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {link.tags.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{link.tags.length - 4}
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="text-xs text-muted-foreground">
                    Added {new Date(link.createdAt).toLocaleDateString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-12 pt-8 border-t">
          <p className="text-muted-foreground text-sm mb-4">Powered by My Link Storage</p>
          <Button asChild variant="outline">
            <Link href="/">Create Your Own Collection</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
