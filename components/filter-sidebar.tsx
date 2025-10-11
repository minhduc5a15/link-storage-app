"use client"
import { Filter, X, Calendar, TagIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import type { Link } from "@/lib/types"

interface FilterSidebarProps {
  links: Link[]
  selectedTags: string[]
  onTagsChange: (tags: string[]) => void
  sortBy: string
  onSortChange: (sort: string) => void
  isOpen: boolean
  onToggle: () => void
}

export function FilterSidebar({
  links,
  selectedTags,
  onTagsChange,
  sortBy,
  onSortChange,
  isOpen,
  onToggle,
}: FilterSidebarProps) {
  const allTags = Array.from(new Set(links.flatMap((link) => link.tags || []))).sort()

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter((t) => t !== tag))
    } else {
      onTagsChange([...selectedTags, tag])
    }
  }

  const clearAllFilters = () => {
    onTagsChange([])
    onSortChange("newest")
  }

  if (!isOpen) {
    return (
      <Button variant="outline" onClick={onToggle} className="fixed top-4 right-4 z-50 bg-transparent">
        <Filter className="h-4 w-4 mr-2" />
        Bộ lọc
        {selectedTags.length > 0 && (
          <Badge variant="secondary" className="ml-2 text-xs">
            {selectedTags.length}
          </Badge>
        )}
      </Button>
    )
  }

  return (
    <div className="fixed inset-0 z-50 lg:relative lg:inset-auto">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm lg:hidden" onClick={onToggle} />
      <Card className="absolute right-4 top-4 w-80 max-h-[calc(100vh-2rem)] overflow-hidden lg:relative lg:right-auto lg:top-auto lg:w-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Bộ lọc & Sắp xếp
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={onToggle} className="h-8 w-8 p-0">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6 overflow-y-auto max-h-[calc(100vh-8rem)]">
          {/* Sort Options */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <h4 className="font-semibold text-sm">Sắp xếp</h4>
            </div>
            <Select value={sortBy} onValueChange={onSortChange}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Mới nhất</SelectItem>
                <SelectItem value="oldest">Cũ nhất</SelectItem>
                <SelectItem value="title">Theo tên A-Z</SelectItem>
                <SelectItem value="title-desc">Theo tên Z-A</SelectItem>
                <SelectItem value="updated">Cập nhật gần đây</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Tag Filters */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TagIcon className="h-4 w-4 text-muted-foreground" />
                <h4 className="font-semibold text-sm">Tags</h4>
              </div>
              {selectedTags.length > 0 && (
                <Button variant="ghost" size="sm" onClick={() => onTagsChange([])} className="h-auto p-1 text-xs">
                  Xóa tất cả
                </Button>
              )}
            </div>

            {allTags.length === 0 ? (
              <p className="text-sm text-muted-foreground">Chưa có tag nào</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {allTags.map((tag) => {
                  const isSelected = selectedTags.includes(tag)
                  const count = links.filter((link) => link.tags?.includes(tag)).length

                  return (
                    <div
                      key={tag}
                      className={`flex items-center justify-between p-2 rounded-md cursor-pointer transition-colors ${
                        isSelected ? "bg-primary/10 border border-primary/20" : "hover:bg-muted"
                      }`}
                      onClick={() => toggleTag(tag)}
                    >
                      <span className={`text-sm ${isSelected ? "text-primary font-medium" : ""}`}>{tag}</span>
                      <Badge variant={isSelected ? "default" : "secondary"} className="text-xs">
                        {count}
                      </Badge>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Active Filters */}
          {selectedTags.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h4 className="font-semibold text-sm">Bộ lọc đang áp dụng</h4>
                <div className="flex flex-wrap gap-1">
                  {selectedTags.map((tag) => (
                    <Badge key={tag} variant="default" className="text-xs">
                      {tag}
                      <button onClick={() => toggleTag(tag)} className="ml-1 hover:text-destructive">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
                <Button variant="outline" size="sm" onClick={clearAllFilters} className="w-full bg-transparent">
                  Xóa tất cả bộ lọc
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
