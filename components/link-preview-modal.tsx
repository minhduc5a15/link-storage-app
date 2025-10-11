"use client"

import { useState } from "react"
import { ExternalLink, Calendar, Tag, Globe, Edit3, Trash2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import type { Link } from "@/lib/types"

interface LinkPreviewModalProps {
  link: Link | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onEdit: (link: Link) => void
  onDelete: (id: string) => void
}

export function LinkPreviewModal({ link, open, onOpenChange, onEdit, onDelete }: LinkPreviewModalProps) {
  const [imageError, setImageError] = useState(false)

  if (!link) return null

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleDelete = () => {
    if (confirm("Bạn có chắc chắn muốn xóa link này?")) {
      onDelete(link._id!.toString())
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh]">
        <DialogHeader className="space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              {link.favicon && (
                <img
                  src={link.favicon || "/placeholder.svg"}
                  alt=""
                  className="w-6 h-6 rounded-sm shrink-0"
                  onError={(e) => {
                    e.currentTarget.style.display = "none"
                  }}
                />
              )}
              <div className="min-w-0 flex-1">
                <DialogTitle className="text-xl font-bold text-balance leading-tight">{link.title}</DialogTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Globe className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{new URL(link.url).hostname}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-1 shrink-0">
              <Button variant="outline" size="sm" onClick={() => onEdit(link)}>
                <Edit3 className="h-4 w-4 mr-1" />
                Sửa
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDelete}
                className="text-destructive hover:text-destructive bg-transparent"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Xóa
              </Button>
            </div>
          </div>

          <Button asChild className="w-full">
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Mở Link
            </a>
          </Button>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-6">
            {/* Preview Image */}
            {link.image && !imageError && (
              <div className="rounded-lg overflow-hidden bg-muted">
                <img
                  src={link.image || "/placeholder.svg"}
                  alt={link.title}
                  className="w-full h-64 object-cover"
                  onError={() => setImageError(true)}
                />
              </div>
            )}

            {/* Description */}
            {link.description && (
              <div className="space-y-2">
                <h4 className="font-semibold text-sm">Mô tả</h4>
                <DialogDescription className="text-sm leading-relaxed whitespace-pre-wrap">
                  {link.description}
                </DialogDescription>
              </div>
            )}

            {/* Tags */}
            {link.tags && link.tags.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  <h4 className="font-semibold text-sm">Tags</h4>
                </div>
                <div className="flex flex-wrap gap-2">
                  {link.tags.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="text-sm px-3 py-1">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            {/* Metadata */}
            <div className="space-y-3">
              <h4 className="font-semibold text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Thông tin
              </h4>
              <div className="grid grid-cols-1 gap-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ngày thêm:</span>
                  <span>{formatDate(link.createdAt)}</span>
                </div>
                {link.updatedAt && new Date(link.updatedAt).getTime() !== new Date(link.createdAt).getTime() && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cập nhật lần cuối:</span>
                    <span>{formatDate(link.updatedAt)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">URL:</span>
                  <span className="truncate max-w-[300px] text-primary">{link.url}</span>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
