"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Copy, Share2, Globe, Lock, Check } from "lucide-react"
import type { Collection } from "@/lib/types"

interface ShareCollectionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  collection: Collection
  onCollectionUpdated: (collection: Collection) => void
}

export function ShareCollectionDialog({
  open,
  onOpenChange,
  collection,
  onCollectionUpdated,
}: ShareCollectionDialogProps) {
  const [isPublic, setIsPublic] = useState(collection.isPublic || false)
  const [shareUrl, setShareUrl] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [copied, setCopied] = useState(false)

  const handleTogglePublic = async (newIsPublic: boolean) => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/collections/${collection._id}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: newIsPublic }),
      })

      if (response.ok) {
        const result = await response.json()
        setIsPublic(newIsPublic)
        setShareUrl(result.shareUrl)

        const updatedCollection = {
          ...collection,
          isPublic: newIsPublic,
          shareId: result.shareId,
        }
        onCollectionUpdated(updatedCollection)
      }
    } catch (error) {
      console.error("Error updating collection share status:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleCopyUrl = async () => {
    if (shareUrl) {
      try {
        await navigator.clipboard.writeText(shareUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (error) {
        console.error("Failed to copy URL:", error)
      }
    }
  }

  const handleShare = async () => {
    if (shareUrl && navigator.share) {
      try {
        await navigator.share({
          title: `${collection.name} - Shared Link Collection`,
          text: collection.description || `Check out this collection of links`,
          url: shareUrl,
        })
      } catch (error) {
        // Fallback to copy
        handleCopyUrl()
      }
    } else {
      handleCopyUrl()
    }
  }

  // Set initial share URL if collection is already public
  useState(() => {
    if (collection.isPublic && collection.shareId) {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"
      setShareUrl(`${baseUrl}/shared/${collection.shareId}`)
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Collection
          </DialogTitle>
          <DialogDescription>
            Make your "{collection.name}" collection public and shareable with others.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Public Toggle */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {isPublic ? (
                    <Globe className="h-5 w-5 text-green-600" />
                  ) : (
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  )}
                  <div>
                    <CardTitle className="text-base">{isPublic ? "Public Collection" : "Private Collection"}</CardTitle>
                    <CardDescription className="text-sm">
                      {isPublic ? "Anyone with the link can view this collection" : "Only you can view this collection"}
                    </CardDescription>
                  </div>
                </div>
                <Switch checked={isPublic} onCheckedChange={handleTogglePublic} disabled={isLoading} />
              </div>
            </CardHeader>
          </Card>

          {/* Share URL */}
          {isPublic && shareUrl && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Share Link</CardTitle>
                <CardDescription>Copy this link to share your collection with others.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Input value={shareUrl} readOnly className="font-mono text-sm" />
                  <Button variant="outline" size="sm" onClick={handleCopyUrl} className="shrink-0 bg-transparent">
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
                <Button onClick={handleShare} className="w-full bg-transparent" variant="outline">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Collection
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Info */}
          <Card className="bg-muted/50">
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">
                <p className="mb-2">
                  <strong>What gets shared:</strong> Collection name, description, and all links with their titles,
                  descriptions, and tags.
                </p>
                <p>
                  <strong>What stays private:</strong> Your personal analytics data and edit capabilities.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
