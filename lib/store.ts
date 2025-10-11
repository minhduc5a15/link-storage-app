import { create } from "zustand"
import type { Link, Collection } from "./types"

interface LinkStore {
  links: Link[]
  collections: Collection[]
  searchTerm: string
  selectedIds: string[]
  isAddDialogOpen: boolean
  editingLink: Link | null
  previewLink: Link | null

  // Actions
  setLinks: (links: Link[]) => void
  addLink: (link: Link) => void
  updateLink: (link: Link) => void
  deleteLink: (id: string) => void
  togglePin: (id: string) => void
  incrementClickCount: (id: string) => void

  setCollections: (collections: Collection[]) => void
  addCollection: (collection: Collection) => void
  updateCollection: (collection: Collection) => void
  deleteCollection: (id: string) => void

  setSearchTerm: (term: string) => void
  setSelectedIds: (ids: string[]) => void
  toggleSelectedId: (id: string) => void
  clearSelectedIds: () => void

  setIsAddDialogOpen: (open: boolean) => void
  setEditingLink: (link: Link | null) => void
  setPreviewLink: (link: Link | null) => void
}

export const useLinkStore = create<LinkStore>((set) => ({
  links: [],
  collections: [],
  searchTerm: "",
  selectedIds: [],
  isAddDialogOpen: false,
  editingLink: null,
  previewLink: null,

  // Link actions
  setLinks: (links) => set({ links }),
  addLink: (link) => set((state) => ({ links: [link, ...state.links] })),
  updateLink: (updatedLink) =>
    set((state) => ({
      links: state.links.map((link) => (link._id === updatedLink._id ? updatedLink : link)),
    })),
  deleteLink: (id) =>
    set((state) => ({
      links: state.links.filter((link) => link._id?.toString() !== id),
      selectedIds: state.selectedIds.filter((selectedId) => selectedId !== id),
    })),
  togglePin: (id) =>
    set((state) => ({
      links: state.links.map((link) => (link._id?.toString() === id ? { ...link, isPinned: !link.isPinned } : link)),
    })),
  incrementClickCount: (id) =>
    set((state) => ({
      links: state.links.map((link) =>
        link._id?.toString() === id
          ? { ...link, clickCount: (link.clickCount || 0) + 1, lastClickedAt: new Date() }
          : link,
      ),
    })),

  // Collection actions
  setCollections: (collections) => set({ collections }),
  addCollection: (collection) =>
    set((state) => ({
      collections: [...state.collections, collection],
    })),
  updateCollection: (updatedCollection) =>
    set((state) => ({
      collections: state.collections.map((collection) =>
        collection._id === updatedCollection._id ? updatedCollection : collection,
      ),
    })),
  deleteCollection: (id) =>
    set((state) => ({
      collections: state.collections.filter((collection) => collection._id?.toString() !== id),
    })),

  // UI state actions
  setSearchTerm: (term) => set({ searchTerm: term }),
  setSelectedIds: (ids) => set({ selectedIds: ids }),
  toggleSelectedId: (id) =>
    set((state) => ({
      selectedIds: state.selectedIds.includes(id)
        ? state.selectedIds.filter((selectedId) => selectedId !== id)
        : [...state.selectedIds, id],
    })),
  clearSelectedIds: () => set({ selectedIds: [] }),

  setIsAddDialogOpen: (open) => set({ isAddDialogOpen: open }),
  setEditingLink: (link) => set({ editingLink: link }),
  setPreviewLink: (link) => set({ previewLink: link }),
}))
