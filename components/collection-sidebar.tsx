"use client"

import { useState, useEffect } from "react"
import { Plus, Folder, FolderOpen, MoreHorizontal, Edit3, Trash2, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { AddCollectionDialog } from "@/components/add-collection-dialog"
import { EditCollectionDialog } from "@/components/edit-collection-dialog"
import { ShareCollectionDialog } from "@/components/share-collection-dialog"
import type { Collection } from "@/lib/types"

interface CollectionSidebarProps {
  selectedCollectionId: string | null
  onCollectionSelect: (collectionId: string | null) => void
}

export function CollectionSidebar({ selectedCollectionId, onCollectionSelect }: CollectionSidebarProps) {
  const [collections, setCollections] = useState<Collection[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null)
  const [sharingCollection, setSharingCollection] = useState<Collection | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const fetchCollections = async () => {
    try {
      const response = await fetch("/api/collections")
      if (response.ok) {
        const data = await response.json()
        setCollections(data)
      }
    } catch (error) {
      console.error("Error fetching collections:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteCollection = async (id: string) => {
    if (!confirm("Are you sure you want to delete this collection? Links will be moved to uncategorized.")) return

    try {
      const response = await fetch(`/api/collections/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        setCollections(collections.filter((c) => c._id?.toString() !== id))
        if (selectedCollectionId === id) {
          onCollectionSelect(null)
        }
      }
    } catch (error) {
      console.error("Error deleting collection:", error)
    }
  }

  const handleAddCollection = (newCollection: Collection) => {
    setCollections([newCollection, ...collections])
  }

  const handleUpdateCollection = (updatedCollection: Collection) => {
    setCollections(collections.map((c) => (c._id === updatedCollection._id ? updatedCollection : c)))
    setEditingCollection(null)
    setSharingCollection(null)
  }

  useEffect(() => {
    fetchCollections()
  }, [])

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Collections</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setIsAddDialogOpen(true)} className="h-8 w-8 p-0">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-1">
            {/* All Links */}
            <button
              onClick={() => onCollectionSelect(null)}
              className={`w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors ${
                selectedCollectionId === null ? "bg-accent" : ""
              }`}
            >
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1 text-left">All Links</span>
            </button>

            {/* Uncategorized */}
            <button
              onClick={() => onCollectionSelect("uncategorized")}
              className={`w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors ${
                selectedCollectionId === "uncategorized" ? "bg-accent" : ""
              }`}
            >
              <Folder className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1 text-left">Uncategorized</span>
            </button>

            {/* Collections */}
            {collections.map((collection) => (
              <div
                key={collection._id?.toString()}
                className={`group flex items-center gap-2 px-4 py-2 text-sm hover:bg-accent transition-colors ${
                  selectedCollectionId === collection._id?.toString() ? "bg-accent" : ""
                }`}
              >
                <button
                  onClick={() => onCollectionSelect(collection._id?.toString() || null)}
                  className="flex items-center gap-2 flex-1 min-w-0"
                >
                  <div className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: collection.color }} />
                  <span className="truncate">{collection.name}</span>
                  {collection.isPublic && <Share2 className="h-3 w-3 text-muted-foreground shrink-0" />}
                  {collection.linkCount !== undefined && collection.linkCount > 0 && (
                    <Badge variant="secondary" className="text-xs ml-auto">
                      {collection.linkCount}
                    </Badge>
                  )}
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setSharingCollection(collection)}>
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setEditingCollection(collection)}>
                      <Edit3 className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDeleteCollection(collection._id?.toString() || "")}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <AddCollectionDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onCollectionAdded={handleAddCollection}
      />

      {editingCollection && (
        <EditCollectionDialog
          open={!!editingCollection}
          onOpenChange={(open) => !open && setEditingCollection(null)}
          collection={editingCollection}
          onCollectionUpdated={handleUpdateCollection}
        />
      )}

      {sharingCollection && (
        <ShareCollectionDialog
          open={!!sharingCollection}
          onOpenChange={(open) => !open && setSharingCollection(null)}
          collection={sharingCollection}
          onCollectionUpdated={handleUpdateCollection}
        />
      )}
    </>
  )
}
