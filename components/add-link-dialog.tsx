"use client"

import type React from "react"

import { useState, useEffect } from "react"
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
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Plus, Loader2 } from "lucide-react"
import type { LinkPreview } from "@/lib/types"
import { useCollections } from "@/lib/hooks/use-collections"
import { useLinkActions } from "@/lib/hooks/use-link-actions"

interface AddLinkDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedCollectionId?: string | null
}

export function AddLinkDialog({ open, onOpenChange, selectedCollectionId }: AddLinkDialogProps) {
  const [url, setUrl] = useState("")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState("")
  const [collectionId, setCollectionId] = useState<string>("uncategorized")
  const [preview, setPreview] = useState<LinkPreview | null>(null)
  const [isLoadingPreview, setIsLoadingPreview] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { collections } = useCollections()
  const { createLink } = useLinkActions()

  useEffect(() => {
    if (open) {
      if (selectedCollectionId && selectedCollectionId !== "all" && selectedCollectionId !== "uncategorized") {
        setCollectionId(selectedCollectionId)
      }
    }
  }, [open, selectedCollectionId])

  const fetchPreview = async (urlToPreview: string) => {
    if (!urlToPreview) return

    setIsLoadingPreview(true)
    try {
      const response = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlToPreview }),
      })

      if (response.ok) {
        const previewData: LinkPreview = await response.json()
        setPreview(previewData)
        setTitle(previewData.title)
        setDescription(previewData.description || "")
      }
    } catch (error) {
      console.error("Error fetching preview:", error)
    } finally {
      setIsLoadingPreview(false)
    }
  }

  const handleUrlChange = (newUrl: string) => {
    setUrl(newUrl)
    if (newUrl && newUrl.startsWith("http")) {
      fetchPreview(newUrl)
    }
  }

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag("")
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url || !title) return

    setIsSubmitting(true)
    try {
      await createLink({
        url,
        title,
        description,
        favicon: preview?.favicon,
        image: preview?.image,
        tags,
        collectionId: collectionId || undefined,
      })

      resetForm()
      onOpenChange(false)
    } catch (error) {
      console.error("Error adding link:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setUrl("")
    setTitle("")
    setDescription("")
    setTags([])
    setNewTag("")
    setCollectionId("uncategorized")
    setPreview(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add New Link</DialogTitle>
          <DialogDescription>Add a new link to your collection</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="url">URL *</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              required
            />
            {isLoadingPreview && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading preview...
              </div>
            )}
          </div>

          {preview?.image && (
            <div className="rounded-md overflow-hidden">
              <img src={preview.image || "/placeholder.svg"} alt="Preview" className="w-full h-32 object-cover" />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              placeholder="Link title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of this link..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="collection">Collection</Label>
            <Select value={collectionId} onValueChange={setCollectionId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a collection (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="uncategorized">Uncategorized</SelectItem>
                {collections.map((collection) => (
                  <SelectItem key={collection._id?.toString()} value={collection._id?.toString() || "uncategorized"}>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: collection.color }} />
                      {collection.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Tags</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
              />
              <Button type="button" variant="outline" size="sm" onClick={addTag}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                    <button type="button" onClick={() => removeTag(tag)} className="ml-1 hover:text-destructive">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!url || !title || isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Add Link
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
