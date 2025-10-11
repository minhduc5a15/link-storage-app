import { useLinkStore } from "../store";
import { useLinks } from "./use-links";
import { type Link } from "../types";

export function useLinkActions() {
  const { mutate } = useLinks();
  const {
    togglePin: togglePinStore,
    incrementClickCount,
    deleteLink: deleteLinkStore,
    updateLink: updateLinkStore,
    addLink: addLinkStore,
  } = useLinkStore();

  const deleteLink = async (id: string) => {
    if (!confirm("Are you sure you want to delete this link?")) return;

    try {
      const response = await fetch(`/api/links/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        deleteLinkStore(id);
        mutate();
      }
    } catch (error) {
      console.error("Error deleting link:", error);
    }
  };

  const togglePin = async (id: string, isPinned: boolean) => {
    try {
      const response = await fetch(`/api/links/${id}/pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPinned: !isPinned }),
      });

      if (response.ok) {
        togglePinStore(id);
        mutate();
      }
    } catch (error) {
      console.error("Error toggling pin:", error);
    }
  };

  const trackClick = async (id: string) => {
    try {
      await fetch(`/api/links/${id}/click`, {
        method: "POST",
      });
      incrementClickCount(id);
    } catch (error) {
      console.error("Error tracking click:", error);
    }
  };

  const updateLink = async (link: Link) => {
    try {
      const response = await fetch(`/api/links/${link._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(link),
      });

      if (response.ok) {
        const updatedLink = await response.json();
        updateLinkStore(updatedLink);
        mutate();
        return updatedLink;
      }
    } catch (error) {
      console.error("Error updating link:", error);
    }
  };

  const createLink = async (linkData: Partial<Link>) => {
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(linkData),
      });

      if (response.ok) {
        const newLink = await response.json();
        addLinkStore(newLink);
        mutate();
        return newLink;
      }
    } catch (error) {
      console.error("Error creating link:", error);
    }
  };

  return {
    deleteLink,
    togglePin,
    trackClick,
    updateLink,
    createLink,
  };
}
