"use client";

import { useState } from "react";
import { Trash2, TagIcon, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { Link } from "@/lib/types";

interface BulkActionsProps {
  links: Link[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  onBulkDelete: (ids: string[]) => void;
  onBulkAddTags: (ids: string[], tags: string[]) => void;
}

export function BulkActions({
  links,
  selectedIds,
  onSelectionChange,
  onBulkDelete,
  onBulkAddTags,
}: BulkActionsProps) {
  const [newTag, setNewTag] = useState("");
  const [isAddingTags, setIsAddingTags] = useState(false);

  const selectedLinks = links.filter((link) =>
    selectedIds.includes(link._id!.toString())
  );
  const isAllSelected = links.length > 0 && selectedIds.length === links.length;
  const isPartiallySelected =
    selectedIds.length > 0 && selectedIds.length < links.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(links.map((link) => link._id!.toString()));
    }
  };

  const handleBulkDelete = () => {
    if (
      confirm(`Bạn có chắc chắn muốn xóa ${selectedIds.length} link đã chọn?`)
    ) {
      onBulkDelete(selectedIds);
      onSelectionChange([]);
    }
  };

  const handleAddTags = () => {
    if (newTag.trim()) {
      onBulkAddTags(selectedIds, [newTag.trim()]);
      setNewTag("");
      setIsAddingTags(false);
    }
  };

  if (selectedIds.length === 0) {
    return (
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Checkbox
              checked={isAllSelected}
              onCheckedChange={toggleSelectAll}
            />
            <span className="text-sm text-muted-foreground">
              Chọn tất cả ({links.length} link)
            </span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-6 border-primary/20">
      <CardContent className="p-4">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Checkbox
                checked={isAllSelected}
                ref={(el) => {
                  if (el)
                    (el as HTMLInputElement).indeterminate =
                      isPartiallySelected;
                }}
                onCheckedChange={toggleSelectAll}
              />
              <span className="font-medium">
                Đã chọn {selectedIds.length} / {links.length} link
              </span>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsAddingTags(!isAddingTags)}
              >
                <TagIcon className="h-4 w-4 mr-1" />
                Thêm Tags
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleBulkDelete}
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Xóa
              </Button>
            </div>
          </div>

          {isAddingTags && (
            <>
              <Separator />
              <div className="flex gap-2">
                <Input
                  placeholder="Nhập tag mới..."
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleAddTags()}
                  className="flex-1"
                />
                <Button
                  size="sm"
                  onClick={handleAddTags}
                  disabled={!newTag.trim()}
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddingTags(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}

          {selectedLinks.length > 0 && (
            <>
              <Separator />
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Links đã chọn:</h4>
                <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                  {selectedLinks.slice(0, 10).map((link) => (
                    <Badge
                      key={link._id!.toString()}
                      variant="secondary"
                      className="text-xs"
                    >
                      {link.title.length > 20
                        ? `${link.title.slice(0, 20)}...`
                        : link.title}
                    </Badge>
                  ))}
                  {selectedLinks.length > 10 && (
                    <Badge variant="outline" className="text-xs">
                      +{selectedLinks.length - 10} khác
                    </Badge>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
