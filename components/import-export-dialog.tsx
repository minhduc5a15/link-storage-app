"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, Download, FileJson, FileSpreadsheet, Chrome, FileBox as Firefox, Loader2 } from "lucide-react"
import type { Collection, Link } from "@/lib/types"

interface ImportExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  collections: Collection[]
  selectedCollectionId?: string | null
  onLinksImported: (links: Link[]) => void
}

export function ImportExportDialog({
  open,
  onOpenChange,
  collections,
  selectedCollectionId,
  onLinksImported,
}: ImportExportDialogProps) {
  const [isImporting, setIsImporting] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [importCollectionId, setImportCollectionId] = useState<string>("uncategorized")
  const [exportCollectionId, setExportCollectionId] = useState<string>("all")
  const [importResult, setImportResult] = useState<{ success: boolean; count: number } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const parseBookmarksFile = (content: string): any[] => {
    try {
      // Try parsing as JSON first (for exported JSON files)
      const jsonData = JSON.parse(content)
      if (jsonData.links && Array.isArray(jsonData.links)) {
        return jsonData.links
      }
      return []
    } catch {
      // Try parsing as HTML (Chrome/Firefox bookmarks)
      const parser = new DOMParser()
      const doc = parser.parseFromString(content, "text/html")
      const bookmarks: any[] = []

      const parseBookmarkNode = (node: Element, folder = "") => {
        const links = node.querySelectorAll("a[href]")
        links.forEach((link) => {
          const url = link.getAttribute("href")
          const title = link.textContent?.trim()
          const addDate = link.getAttribute("add_date")

          if (url && title) {
            bookmarks.push({
              url,
              title,
              dateAdded: addDate ? new Date(Number.parseInt(addDate) * 1000) : new Date(),
              folder,
            })
          }
        })

        // Recursively parse folders
        const folders = node.querySelectorAll("dt > h3")
        folders.forEach((folderHeader) => {
          const folderName = folderHeader.textContent?.trim() || "Untitled Folder"
          const folderContent = folderHeader.parentElement?.nextElementSibling
          if (folderContent && folderContent.tagName === "DL") {
            parseBookmarkNode(folderContent, folderName)
          }
        })
      }

      parseBookmarkNode(doc)
      return bookmarks
    }
  }

  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsImporting(true)
    setImportResult(null)

    try {
      const content = await file.text()
      const bookmarks = parseBookmarksFile(content)

      if (bookmarks.length === 0) {
        throw new Error("No valid bookmarks found in file")
      }

      const response = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookmarks,
          collectionId: importCollectionId === "uncategorized" ? undefined : importCollectionId,
        }),
      })

      if (response.ok) {
        const result = await response.json()
        setImportResult({ success: true, count: result.imported })
        onLinksImported(result.links)
      } else {
        throw new Error("Failed to import bookmarks")
      }
    } catch (error) {
      console.error("Import error:", error)
      setImportResult({ success: false, count: 0 })
    } finally {
      setIsImporting(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleExport = async (format: "json" | "csv") => {
    setIsExporting(true)
    try {
      const params = new URLSearchParams({
        format,
        collectionId: exportCollectionId,
      })

      const response = await fetch(`/api/export?${params}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download =
          response.headers.get("Content-Disposition")?.split("filename=")[1]?.replace(/"/g, "") || `links.${format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      }
    } catch (error) {
      console.error("Export error:", error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Import & Export Links</DialogTitle>
          <DialogDescription>
            Import bookmarks from your browser or export your links to backup files.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="import" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="import">Import</TabsTrigger>
            <TabsTrigger value="export">Export</TabsTrigger>
          </TabsList>

          <TabsContent value="import" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import Bookmarks
                </CardTitle>
                <CardDescription>
                  Import bookmarks from Chrome, Firefox, or previously exported JSON files.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="import-collection">Import to Collection</Label>
                  <Select value={importCollectionId} onValueChange={setImportCollectionId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="uncategorized">Uncategorized</SelectItem>
                      {collections.map((collection) => (
                        <SelectItem key={collection._id?.toString()} value={collection._id?.toString() || ""}>
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: collection.color }} />
                            {collection.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bookmark-file">Select Bookmarks File</Label>
                  <Input
                    ref={fileInputRef}
                    id="bookmark-file"
                    type="file"
                    accept=".html,.json"
                    onChange={handleFileImport}
                    disabled={isImporting}
                  />
                  <div className="text-sm text-muted-foreground">
                    Supported formats: HTML (Chrome/Firefox bookmarks), JSON (exported files)
                  </div>
                </div>

                {isImporting && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Importing bookmarks...
                  </div>
                )}

                {importResult && (
                  <div
                    className={`p-3 rounded-md text-sm ${
                      importResult.success
                        ? "bg-green-50 text-green-700 border border-green-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {importResult.success
                      ? `Successfully imported ${importResult.count} links!`
                      : "Failed to import bookmarks. Please check the file format."}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Chrome className="h-5 w-5 text-blue-500" />
                      <span className="font-medium">Chrome</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Settings → Bookmarks → Bookmark manager → Export bookmarks
                    </p>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Firefox className="h-5 w-5 text-orange-500" />
                      <span className="font-medium">Firefox</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Bookmarks → Manage bookmarks → Import and Backup → Export
                    </p>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="export" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Links
                </CardTitle>
                <CardDescription>Export your links to JSON or CSV format for backup or sharing.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="export-collection">Export Collection</Label>
                  <Select value={exportCollectionId} onValueChange={setExportCollectionId}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Links</SelectItem>
                      <SelectItem value="uncategorized">Uncategorized</SelectItem>
                      {collections.map((collection) => (
                        <SelectItem key={collection._id?.toString()} value={collection._id?.toString() || ""}>
                          <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: collection.color }} />
                            {collection.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button
                    onClick={() => handleExport("json")}
                    disabled={isExporting}
                    className="h-auto p-4 flex-col gap-2"
                  >
                    <FileJson className="h-6 w-6" />
                    <div>
                      <div className="font-medium">JSON Format</div>
                      <div className="text-xs opacity-75">Complete data with metadata</div>
                    </div>
                  </Button>
                  <Button
                    onClick={() => handleExport("csv")}
                    disabled={isExporting}
                    variant="outline"
                    className="h-auto p-4 flex-col gap-2"
                  >
                    <FileSpreadsheet className="h-6 w-6" />
                    <div>
                      <div className="font-medium">CSV Format</div>
                      <div className="text-xs opacity-75">Spreadsheet compatible</div>
                    </div>
                  </Button>
                </div>

                {isExporting && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Preparing export...
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
