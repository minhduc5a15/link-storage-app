"use client"

import { useState } from "react"
import { ExternalLink, Edit3, Trash2, Pin, PinOff, MoreHorizontal, Eye, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Link } from "@/lib/types"

interface LinksTableProps {
  links: Link[]
  selectedIds: string[]
  onSelectionChange: (ids: string[]) => void
  onEdit: (link: Link) => void
  onDelete: (id: string) => void
  onPreview: (link: Link) => void
  onTogglePin: (id: string, isPinned: boolean) => void
  onLinkClick: (link: Link) => void
}

export function LinksTable({
  links,
  selectedIds,
  onSelectionChange,
  onEdit,
  onDelete,
  onPreview,
  onTogglePin,
  onLinkClick,
}: LinksTableProps) {
  const [selectAll, setSelectAll] = useState(false)

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked)
    if (checked) {
      onSelectionChange(links.map((link) => link._id!.toString()))
    } else {
      onSelectionChange([])
    }
  }

  const handleSelectLink = (id: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedIds, id])
    } else {
      onSelectionChange(selectedIds.filter((selectedId) => selectedId !== id))
      setSelectAll(false)
    }
  }

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">Saved Links</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="w-12">
                  <Checkbox checked={selectAll} onCheckedChange={handleSelectAll} aria-label="Select all links" />
                </TableHead>
                <TableHead className="font-semibold">Title</TableHead>
                <TableHead className="font-semibold">URL</TableHead>
                <TableHead className="font-semibold">Category</TableHead>
                <TableHead className="font-semibold">Tags</TableHead>
                <TableHead className="font-semibold">Date Added</TableHead>
                <TableHead className="font-semibold w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {links.map((link) => (
                <TableRow
                  key={link._id!.toString()}
                  className={`hover:bg-muted/30 transition-colors ${
                    selectedIds.includes(link._id!.toString()) ? "bg-accent/10" : ""
                  }`}
                >
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(link._id!.toString())}
                      onCheckedChange={(checked) => handleSelectLink(link._id!.toString(), checked as boolean)}
                      aria-label={`Select ${link.title}`}
                    />
                  </TableCell>

                  <TableCell className="max-w-xs">
                    <div className="flex items-center gap-2">
                      {link.isPinned && <Pin className="h-3 w-3 text-accent shrink-0" />}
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
                      <span className="font-medium truncate">{link.title}</span>
                    </div>
                    {link.description && (
                      <p className="text-sm text-muted-foreground truncate mt-1">{link.description}</p>
                    )}
                  </TableCell>

                  <TableCell className="max-w-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground truncate">{new URL(link.url).hostname}</span>
                      <Button variant="ghost" size="sm" asChild className="h-6 w-6 p-0 shrink-0">
                        <a href={link.url} target="_blank" rel="noopener noreferrer" onClick={() => onLinkClick(link)}>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </Button>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {link.collectionId || "Uncategorized"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-wrap gap-1 max-w-xs">
                      {link.tags?.slice(0, 2).map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {link.tags && link.tags.length > 2 && (
                        <Badge variant="outline" className="text-xs">
                          +{link.tags.length - 2}
                        </Badge>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {new Date(link.createdAt).toLocaleDateString()}
                    {(link.clickCount || 0) > 0 && (
                      <div className="flex items-center gap-1 mt-1">
                        <BarChart3 className="h-3 w-3" />
                        <span className="text-xs">{link.clickCount} clicks</span>
                      </div>
                    )}
                  </TableCell>

                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onPreview(link)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEdit(link)}>
                          <Edit3 className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onTogglePin(link._id!.toString(), link.isPinned || false)}>
                          {link.isPinned ? (
                            <>
                              <PinOff className="h-4 w-4 mr-2" />
                              Unpin
                            </>
                          ) : (
                            <>
                              <Pin className="h-4 w-4 mr-2" />
                              Pin
                            </>
                          )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => onDelete(link._id!.toString())}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {links.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No links found</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
