"use client"

import type React from "react"

import { useState } from "react"
import { ExternalLink, Edit, Trash2, Pin, PinOff, MoreHorizontal, Copy, FolderPlus, Check } from "lucide-react"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"
import type { Link, Collection } from "@/lib/types"
import { useLinkActions } from "@/lib/hooks/use-link-actions"

interface LinkHoverPreviewProps {
  link: Link
  collections: Collection[]
  onEdit: (link: Link) => void
  onDelete: (id: string) => void
  onTogglePin: (id: string, isPinned: boolean) => void
  onLinkClick: (link: Link) => void
  children: React.ReactNode
}

export function LinkHoverPreview({
  link,
  collections,
  onEdit,
  onDelete,
  onTogglePin,
  onLinkClick,
  children,
}: LinkHoverPreviewProps) {
  const [imageError, setImageError] = useState(false)
  const [copied, setCopied] = useState(false)

  const { updateLink } = useLinkActions()

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const collection = collections.find((c) => c._id === link.collectionId)

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(link.url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error("Failed to copy:", error)
    }
  }

  const handleMoveToCollection = async (collectionId: string) => {
    try {
      await updateLink({
        ...link,
        collectionId: collectionId === "uncategorized" ? undefined : collectionId,
      })
    } catch (error) {
      console.error("Failed to move to collection:", error)
    }
  }

  return (
    <div className="group relative">
      <HoverCard openDelay={300} closeDelay={100}>
        <HoverCardTrigger asChild>{children}</HoverCardTrigger>
        <HoverCardContent
          className="w-80 p-0 bg-violet-500/[0.1] border-white/10 shadow-2xl backdrop-blur-md"
          side="right"
        >
          <div className="p-4 space-y-3">
            {/* Header with favicon and title */}
            <div className="flex items-start gap-3">
              {link.favicon && (
                <img
                  src={link.favicon || "/placeholder.svg"}
                  alt=""
                  className="w-5 h-5 rounded-sm shrink-0 mt-0.5"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
              <div className="min-w-0 flex-1">
                <h4 className="font-semibold text-sm leading-tight text-slate-100">
                  {link.title}
                </h4>
                <p className="text-xs text-slate-300/70 mt-1">
                  {new URL(link.url).hostname}
                </p>
              </div>
            </div>

            {/* Preview image */}
            {link.image && !imageError && (
              <div className="rounded-lg overflow-hidden bg-white/5">
                <img
                  src={link.image || "/placeholder.svg"}
                  alt={link.title}
                  className="w-full h-32 object-cover"
                  onError={() => setImageError(true)}
                />
              </div>
            )}

            {/* Description */}
            {link.description && (
              <p className="text-xs text-slate-300/80 leading-relaxed line-clamp-3">
                {link.description}
              </p>
            )}

            {/* Tags */}
            {link.tags && link.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {link.tags.slice(0, 3).map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="text-xs px-2 py-0.5 bg-violet-500/20 text-violet-300"
                  >
                    {tag}
                  </Badge>
                ))}
                {link.tags.length > 3 && (
                  <Badge
                    variant="outline"
                    className="text-xs px-2 py-0.5 border-white/20 text-slate-300"
                  >
                    +{link.tags.length - 3}
                  </Badge>
                )}
              </div>
            )}

            <Separator className="bg-white/10" />

            {/* Metadata */}
            <div className="flex items-center justify-between text-xs text-slate-300/70">
              <span>Added {formatDate(link.createdAt)}</span>
              <span>{link.clickCount || 0} clicks</span>
            </div>

            {/* Collection */}
            {collection && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-300/70">Collection:</span>
                <Badge className="text-xs px-2 py-0.5 bg-violet-500/20 text-violet-300">
                  {collection.name}
                </Badge>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-2 pt-2">
              <Button
                size="sm"
                className="flex-1 bg-violet-600 hover:bg-violet-500 text-white"
                onClick={() => {
                  onLinkClick(link);
                  window.open(link.url, "_blank");
                }}
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                Open
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-white/20 text-slate-300 hover:bg-white/10 bg-transparent"
                onClick={() => onEdit(link)}
              >
                <Edit className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>

      <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 w-8 p-0 bg-white/10 hover:bg-white/20 text-slate-300"
            >
              <MoreHorizontal className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="bg-white/[0.04] border-white/10"
            align="end"
          >
            <DropdownMenuItem
              onClick={handleCopyUrl}
              className="text-slate-300 hover:bg-white/10 focus:bg-white/10"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-2 text-emerald-300" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copy URL
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => onEdit(link)}
              className="text-slate-300 hover:bg-white/10 focus:bg-white/10"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() =>
                onTogglePin(link._id?.toString() || "", link.isPinned || false)
              }
              className="text-slate-300 hover:bg-white/10 focus:bg-white/10"
            >
              {link.isPinned ? (
                <>
                  <PinOff className="w-4 h-4 mr-2" />
                  Unpin
                </>
              ) : (
                <>
                  <Pin className="w-4 h-4 mr-2" />
                  Pin
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="text-slate-300 hover:bg-white/10 focus:bg-white/10">
                <FolderPlus className="w-4 h-4 mr-2" />
                Add to Collection
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="bg-white/[0.04] border-white/10">
                <DropdownMenuItem
                  onClick={() => handleMoveToCollection("uncategorized")}
                  className="text-slate-300 hover:bg-white/10 focus:bg-white/10"
                >
                  Uncategorized
                </DropdownMenuItem>
                {collections.map((col) => (
                  <DropdownMenuItem
                    key={col._id?.toString()}
                    onClick={() =>
                      handleMoveToCollection(col._id?.toString() || "")
                    }
                    className="text-slate-300 hover:bg-white/10 focus:bg-white/10"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: col.color }}
                      />
                      {col.name}
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem
              onClick={() => {
                onLinkClick(link);
                window.open(link.url, "_blank");
              }}
              className="text-slate-300 hover:bg-white/10 focus:bg-white/10"
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Open Link
            </DropdownMenuItem>
            <Separator className="bg-white/10" />
            <DropdownMenuItem
              onClick={() => onDelete(link._id?.toString() || "")}
              className="text-red-300 hover:bg-red-500/20 focus:bg-red-500/20"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
