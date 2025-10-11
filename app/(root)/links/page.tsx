"use client";

import { useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { AddLinkDialog } from "@/components/add-link-dialog";
import { EditLinkDialog } from "@/components/edit-link-dialog";
import { LinkPreviewModal } from "@/components/link-preview-modal";
import { ImportExportDialog } from "@/components/import-export-dialog";
import { LinkHoverPreview } from "@/components/link-hover-preview";
import { useAuth } from "@/components/auth-provider";
import { useLinkStore } from "@/lib/store";
import { useLinks } from "@/lib/hooks/use-links";
import { useCollections } from "@/lib/hooks/use-collections";
import { useLinkActions } from "@/lib/hooks/use-link-actions";
import type { Link } from "@/lib/types";

export default function LinksPage() {
  const { admin, isLoading: authLoading } = useAuth();
  const searchParams = useSearchParams();

  const {
    searchTerm,
    setSearchTerm,
    selectedIds,
    setSelectedIds,
    isAddDialogOpen,
    setIsAddDialogOpen,
    editingLink,
    setEditingLink,
    previewLink,
    setPreviewLink,
  } = useLinkStore();

  const { links, isLoading: linksLoading } = useLinks();
  const { collections } = useCollections();
  const { deleteLink, togglePin, trackClick, updateLink } = useLinkActions();

  useEffect(() => {
    const search = searchParams.get("search");
    if (search) {
      setSearchTerm(search);
    }
  }, [searchParams, setSearchTerm]);

  const filteredLinks = useMemo(() => {
    return links
      .filter((link) => {
        const matchesSearch =
          link.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          link.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          link.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
          link.tags?.some((tag) =>
            tag.toLowerCase().includes(searchTerm.toLowerCase())
          );

        return matchesSearch;
      })
      .sort((a, b) => {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;

        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      });
  }, [links, searchTerm]);

  const handleLinkClick = async (link: Link) => {
    await trackClick(link._id?.toString() || "");
  };

  const handleUpdateLink = async (updatedLink: Link) => {
    await updateLink(updatedLink);
    setEditingLink(null);
  };

  if (authLoading || linksLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-500 mx-auto mb-4"></div>
          <p className="text-slate-300">Loading...</p>
        </div>
      </div>
    );
  }

  if (!admin) {
    return null;
  }

  return (
    <div className="space-y-4">
      {searchTerm && (
        <div className="rounded-lg bg-violet-500/10 border border-violet-500/20 p-3">
          <p className="text-sm text-violet-300">
            Showing {filteredLinks.length} result
            {filteredLinks.length !== 1 ? "s" : ""} for "{searchTerm}"
            {filteredLinks.length === 0 && (
              <span className="ml-2 text-slate-300/70">
                - Try different keywords or check your spelling
              </span>
            )}
          </p>
        </div>
      )}

      <div className="rounded-2xl bg-white/[0.04] border border-white/10 overflow-hidden">
        <div className="overflow-auto nice-scroll">
          <table className="min-w-full text-sm">
            <thead className="bg-white/5 text-slate-300/80">
              <tr>
                <th className="text-left px-4 py-3">Title</th>
                <th className="text-left px-4 py-3">URL</th>
                <th className="text-left px-4 py-3">Collection</th>
                <th className="text-right px-4 py-3">Clicks</th>
                <th className="text-center px-4 py-3">Pinned</th>
                <th className="text-right px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredLinks.map((link) => (
                <LinkHoverPreview
                  key={link._id?.toString()}
                  link={link}
                  collections={collections}
                  onEdit={setEditingLink}
                  onDelete={deleteLink}
                  onTogglePin={togglePin}
                  onLinkClick={handleLinkClick}
                >
                  <tr className="hover:bg-white/9 transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <div className="font-medium">{link.title}</div>
                      <div className="text-xs text-slate-300/70">
                        {link.description}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-300 hover:text-sky-200 underline decoration-dotted"
                        onClick={() => handleLinkClick(link)}
                      >
                        {link.url.length > 40
                          ? `${link.url.slice(0, 40)}...`
                          : link.url}
                      </a>
                    </td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-lg text-xs bg-violet-500/20 text-violet-300">
                        {collections.find((c) => c._id === link.collectionId)
                          ?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {link.clickCount || 0}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() =>
                          togglePin(
                            link._id?.toString() || "",
                            link.isPinned || false
                          )
                        }
                        className={`inline-grid place-items-center h-8 w-8 rounded-lg ${
                          link.isPinned
                            ? "bg-amber-500/20 text-amber-300"
                            : "bg-white/5 text-slate-300/70"
                        } hover:bg-white/10`}
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4">
                          <path
                            fill="currentColor"
                            d="m12 17.27l6.18 3.73l-1.64-7.03L21 9.24l-7.19-.61L12 2L10.19 8.63L3 9.24l4.46 4.73L5.82 21z"
                          />
                        </svg>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setEditingLink(link)}
                          className="rounded-lg px-2.5 py-1.5 bg-violet-600/90 hover:bg-violet-500 text-xs"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteLink(link._id?.toString() || "")}
                          className="rounded-lg px-2.5 py-1.5 bg-rose-600/90 hover:bg-rose-500 text-xs"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                </LinkHoverPreview>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AddLinkDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        selectedCollectionId={null}
      />

      {editingLink && (
        <EditLinkDialog
          open={!!editingLink}
          onOpenChange={(open) => !open && setEditingLink(null)}
          link={editingLink}
          onLinkUpdated={handleUpdateLink}
        />
      )}

      <LinkPreviewModal
        link={previewLink}
        open={!!previewLink}
        onOpenChange={(open: boolean) => !open && setPreviewLink(null)}
        onEdit={setEditingLink}
        onDelete={deleteLink}
      />

      <ImportExportDialog
        open={false}
        onOpenChange={() => {}}
        collections={collections}
        selectedCollectionId={null}
        onLinksImported={() => {}}
      />
    </div>
  );
}
