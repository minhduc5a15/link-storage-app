"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { useCollections } from "@/lib/hooks/use-collections"
import { useLinks } from "@/lib/hooks/use-links"
import { AddCollectionDialog } from "@/components/add-collection-dialog"
import { EditCollectionDialog } from "@/components/edit-collection-dialog"
import { ShareCollectionDialog } from "@/components/share-collection-dialog"
import { FolderOpen, Plus, Edit, Trash2, Share2, Link2 } from "lucide-react"
import type { Collection } from "@/lib/types"

export default function CollectionsPage() {
  const { admin, isLoading: authLoading } = useAuth()
  const { collections, isLoading: collectionsLoading, mutate } = useCollections()
  const { links } = useLinks()

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null)
  const [sharingCollection, setSharingCollection] = useState<Collection | null>(null)

  const getCollectionLinkCount = (collectionId: string) => {
    return links.filter((link) => link.collectionId?.toString() === collectionId).length
  }

  const handleDeleteCollection = async (id: string) => {
    if (!confirm("Are you sure you want to delete this collection? Links will be moved to Default collection.")) return

    try {
      const response = await fetch(`/api/collections/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        mutate()
      }
    } catch (error) {
      console.error("Error deleting collection:", error)
    }
  }

  if (authLoading || collectionsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    )
  }

  if (!admin) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Collections</h1>
          <p className="text-slate-300/70 text-sm mt-1">Organize your links into collections</p>
        </div>
        <button
          onClick={() => setIsAddDialogOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium"
        >
          <Plus className="w-4 h-4" />
          New Collection
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {collections.map((collection) => (
          <div
            key={collection._id?.toString()}
            className="rounded-2xl bg-white/[0.04] border border-white/10 p-5 hover:bg-white/[0.06] transition-colors group"
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="h-12 w-12 rounded-xl grid place-items-center"
                style={{ backgroundColor: `${collection.color}20` }}
              >
                <FolderOpen className="w-6 h-6" style={{ color: collection.color }} />
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setSharingCollection(collection)}
                  className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 grid place-items-center"
                  title="Share collection"
                >
                  <Share2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setEditingCollection(collection)}
                  className="h-8 w-8 rounded-lg bg-white/5 hover:bg-white/10 grid place-items-center"
                  title="Edit collection"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDeleteCollection(collection._id?.toString() || "")}
                  className="h-8 w-8 rounded-lg bg-white/5 hover:bg-rose-500/20 text-rose-300 grid place-items-center"
                  title="Delete collection"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="font-semibold text-lg mb-1">{collection.name}</h3>
            <p className="text-sm text-slate-300/70 mb-4 line-clamp-2">{collection.description || "No description"}</p>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <div className="flex items-center gap-2 text-sm text-slate-300/70">
                <Link2 className="w-4 h-4" />
                <span>{getCollectionLinkCount(collection._id?.toString() || "")} links</span>
              </div>
              {collection.isPublic && (
                <span className="px-2 py-1 rounded text-xs bg-emerald-500/20 text-emerald-300">Public</span>
              )}
            </div>
          </div>
        ))}

        {collections.length === 0 && (
          <div className="col-span-full rounded-2xl bg-white/[0.04] border border-white/10 p-12 text-center">
            <FolderOpen className="w-12 h-12 mx-auto mb-4 text-slate-300/50" />
            <h3 className="font-semibold text-lg mb-2">No collections yet</h3>
            <p className="text-slate-300/70 mb-4">Create your first collection to organize your links</p>
            <button
              onClick={() => setIsAddDialogOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-medium"
            >
              <Plus className="w-4 h-4" />
              Create Collection
            </button>
          </div>
        )}
      </div>

      <AddCollectionDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onCollectionAdded={() => mutate()}
      />

      {editingCollection && (
        <EditCollectionDialog
          open={!!editingCollection}
          onOpenChange={(open) => !open && setEditingCollection(null)}
          collection={editingCollection}
          onCollectionUpdated={() => {
            mutate()
            setEditingCollection(null)
          }}
        />
      )}

      {sharingCollection && (
        <ShareCollectionDialog
          open={!!sharingCollection}
          onOpenChange={(open) => !open && setSharingCollection(null)}
          collection={sharingCollection}
          onCollectionUpdated={() => mutate()}
        />
      )}
    </div>
  )
}
