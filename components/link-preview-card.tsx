"use client";

import { useState } from "react";
import { ExternalLink, Eye, EyeOff, Calendar, Tag } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Link } from "@/lib/types";

interface LinkPreviewCardProps {
  link: Link;
  onEdit: (link: Link) => void;
  onDelete: (id: string) => void;
}

export function LinkPreviewCard({
  link,
  onEdit,
  onDelete,
}: LinkPreviewCardProps) {
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [imageError, setImageError] = useState(false);

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("vi-VN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const truncateDescription = (text: string, maxLength = 120) => {
    if (text.length <= maxLength) return text;
    return text.slice(0, maxLength) + "...";
  };

  return (
    <TooltipProvider>
      <Card className="group hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border-border/50 hover:border-primary/20">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              {link.favicon && (
                <div className="shrink-0">
                  <img
                    src={link.favicon || "/placeholder.svg"}
                    alt=""
                    className="w-5 h-5 rounded-sm"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <CardTitle className="text-base font-semibold truncate text-balance leading-tight cursor-default">
                      {link.title}
                    </CardTitle>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">{link.title}</p>
                  </TooltipContent>
                </Tooltip>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground truncate">
                    {new URL(link.url).hostname}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    asChild
                    className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                </div>
              </div>
            </div>

            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(link)}
                className="h-8 w-8 p-0 cursor-pointer"
              >
                <Eye className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(link._id!.toString())}
                className="h-8 w-8 p-0 text-destructive hover:text-destructive cursor-pointer"
              >
                <EyeOff className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0 space-y-4">
          {link.image && !imageError && (
            <div className="relative rounded-lg overflow-hidden bg-muted">
              <img
                src={link.image || "/placeholder.svg"}
                alt={link.title}
                className="w-full h-40 object-cover hover:scale-105 transition-transform duration-300"
                onError={() => setImageError(true)}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          )}

          {link.description && (
            <div className="space-y-2">
              <CardDescription className="text-sm leading-relaxed">
                {showFullDescription
                  ? link.description
                  : truncateDescription(link.description)}
              </CardDescription>
              {link.description.length > 120 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="h-auto p-0 text-xs text-primary hover:text-primary/80 cursor-pointer"
                >
                  {showFullDescription ? "Thu gọn" : "Xem thêm"}
                </Button>
              )}
            </div>
          )}

          {link.tags && link.tags.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Tag className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Tags</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {link.tags.slice(0, 4).map((tag, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="text-xs px-2 py-0.5"
                  >
                    {tag}
                  </Badge>
                ))}
                {link.tags.length > 4 && (
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    +{link.tags.length - 4}
                  </Badge>
                )}
              </div>
            </div>
          )}

          <Separator />

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>Đã thêm {formatDate(link.createdAt)}</span>
            </div>
            {link.updatedAt &&
              new Date(link.updatedAt).getTime() !==
                new Date(link.createdAt).getTime() && (
                <span>Cập nhật {formatDate(link.updatedAt)}</span>
              )}
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
