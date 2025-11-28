'use client'

import { useState, useMemo, useCallback } from 'react'
import { Salon } from '@/types/database'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  MoreHorizontal,
  Pencil,
  Trash2,
  ExternalLink,
  Search,
  Star,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Filter,
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface MerchantsTableProps {
  salons: Salon[]
}

type SortField = 'name' | 'category' | 'city' | 'rating' | 'review_count' | 'created_at'
type SortDirection = 'asc' | 'desc'

interface ColumnWidth {
  image: number
  name: number
  category: number
  location: number
  rating: number
  reviews: number
  status: number
}

const DEFAULT_COLUMN_WIDTHS: ColumnWidth = {
  image: 60,
  name: 180,
  category: 120,
  location: 180,
  rating: 80,
  reviews: 80,
  status: 100,
}

const MIN_COLUMN_WIDTH = 60
const MAX_COLUMN_WIDTH = 400

export function MerchantsTable({ salons }: MerchantsTableProps) {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  // Sorting state
  const [sortField, setSortField] = useState<SortField>('created_at')
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc')

  // Filter state
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [ratingFilter, setRatingFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)

  // Column widths
  const [columnWidths, setColumnWidths] = useState<ColumnWidth>(DEFAULT_COLUMN_WIDTHS)
  const [resizing, setResizing] = useState<keyof ColumnWidth | null>(null)

  // Get unique categories for filter
  const categories = useMemo(() => {
    const cats = new Set<string>()
    salons.forEach(s => {
      if (s.category_name) cats.add(s.category_name)
    })
    return Array.from(cats).sort()
  }, [salons])

  // Handle column resize
  const handleMouseDown = useCallback((column: keyof ColumnWidth) => {
    setResizing(column)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!resizing) return

    const table = e.currentTarget as HTMLElement
    const tableRect = table.getBoundingClientRect()
    const columns = Object.keys(columnWidths) as (keyof ColumnWidth)[]
    const columnIndex = columns.indexOf(resizing)

    let totalPreviousWidth = 0
    for (let i = 0; i < columnIndex; i++) {
      totalPreviousWidth += columnWidths[columns[i]]
    }

    const newWidth = Math.max(
      MIN_COLUMN_WIDTH,
      Math.min(MAX_COLUMN_WIDTH, e.clientX - tableRect.left - totalPreviousWidth)
    )

    setColumnWidths(prev => ({
      ...prev,
      [resizing]: newWidth,
    }))
  }, [resizing, columnWidths])

  const handleMouseUp = useCallback(() => {
    setResizing(null)
  }, [])

  // Handle sorting
  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-4 w-4 ml-1 opacity-50" />
    }
    return sortDirection === 'asc'
      ? <ArrowUp className="h-4 w-4 ml-1" />
      : <ArrowDown className="h-4 w-4 ml-1" />
  }

  // Filter and sort salons
  const filteredAndSortedSalons = useMemo(() => {
    let result = salons.filter((salon) => {
      // Text search
      const matchesSearch =
        salon.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        salon.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        salon.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        salon.slug.toLowerCase().includes(searchQuery.toLowerCase())

      // Category filter
      const matchesCategory =
        categoryFilter === 'all' ||
        salon.category_name === categoryFilter

      // Rating filter
      const matchesRating =
        ratingFilter === 'all' ||
        (ratingFilter === '4+' && salon.rating >= 4) ||
        (ratingFilter === '3+' && salon.rating >= 3) ||
        (ratingFilter === '2+' && salon.rating >= 2) ||
        (ratingFilter === '1+' && salon.rating >= 1)

      // Status filter
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'featured' && salon.featured) ||
        (statusFilter === 'verified' && salon.verified) ||
        (statusFilter === 'none' && !salon.featured && !salon.verified)

      return matchesSearch && matchesCategory && matchesRating && matchesStatus
    })

    // Sort
    result.sort((a, b) => {
      let comparison = 0

      switch (sortField) {
        case 'name':
          comparison = a.name.localeCompare(b.name)
          break
        case 'category':
          comparison = (a.category_name || '').localeCompare(b.category_name || '')
          break
        case 'city':
          comparison = (a.city || '').localeCompare(b.city || '')
          break
        case 'rating':
          comparison = a.rating - b.rating
          break
        case 'review_count':
          comparison = a.review_count - b.review_count
          break
        case 'created_at':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          break
      }

      return sortDirection === 'asc' ? comparison : -comparison
    })

    return result
  }, [salons, searchQuery, categoryFilter, ratingFilter, statusFilter, sortField, sortDirection])

  const hasActiveFilters = categoryFilter !== 'all' || ratingFilter !== 'all' || statusFilter !== 'all'

  const clearFilters = () => {
    setCategoryFilter('all')
    setRatingFilter('all')
    setStatusFilter('all')
  }

  const handleDelete = async () => {
    if (!deleteId) return

    setIsDeleting(true)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any

    // Delete related data first
    await Promise.all([
      supabase.from('salon_amenities').delete().eq('salon_id', deleteId),
      supabase.from('reviews').delete().eq('salon_id', deleteId),
      supabase.from('opening_hours').delete().eq('salon_id', deleteId),
      supabase.from('salon_images').delete().eq('salon_id', deleteId),
      supabase.from('services').delete().eq('salon_id', deleteId),
      supabase.from('service_categories').delete().eq('salon_id', deleteId),
      supabase.from('staff').delete().eq('salon_id', deleteId),
    ])

    // Delete the salon
    const { error } = await supabase.from('salons').delete().eq('id', deleteId)

    if (error) {
      console.error('Error deleting salon:', error)
      alert('Failed to delete merchant')
    } else {
      router.refresh()
    }

    setIsDeleting(false)
    setDeleteId(null)
  }

  const SortableHeader = ({
    field,
    children,
    width,
    columnKey,
  }: {
    field: SortField
    children: React.ReactNode
    width: number
    columnKey: keyof ColumnWidth
  }) => (
    <TableHead
      style={{ width: `${width}px`, minWidth: `${width}px` }}
      className="relative group select-none"
    >
      <button
        className="flex items-center hover:text-primary transition-colors"
        onClick={() => handleSort(field)}
      >
        {children}
        {getSortIcon(field)}
      </button>
      {/* Resize handle */}
      <div
        className="absolute right-0 top-0 h-full w-1 cursor-col-resize bg-transparent hover:bg-primary/50 group-hover:bg-border"
        onMouseDown={(e) => {
          e.preventDefault()
          handleMouseDown(columnKey)
        }}
      />
    </TableHead>
  )

  return (
    <div className="space-y-4">
      {/* Search and Filters */}
      <div className="flex flex-col gap-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, slug, city, or address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant={showFilters ? 'secondary' : 'outline'}
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="h-4 w-4" />
            Filters
            {hasActiveFilters && (
              <Badge variant="default" className="ml-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
                !
              </Badge>
            )}
          </Button>
        </div>

        {/* Filter Row */}
        {showFilters && (
          <div className="flex flex-wrap gap-3 p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Category:</span>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-[150px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Rating:</span>
              <Select value={ratingFilter} onValueChange={setRatingFilter}>
                <SelectTrigger className="w-[120px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ratings</SelectItem>
                  <SelectItem value="4+">4+ Stars</SelectItem>
                  <SelectItem value="3+">3+ Stars</SelectItem>
                  <SelectItem value="2+">2+ Stars</SelectItem>
                  <SelectItem value="1+">1+ Stars</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Status:</span>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="featured">Featured</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="none">No Status</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1">
                <X className="h-4 w-4" />
                Clear Filters
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Results count */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredAndSortedSalons.length} of {salons.length} merchants
      </div>

      {/* Table */}
      <div
        className="rounded-md border overflow-x-auto"
        onMouseMove={resizing ? handleMouseMove : undefined}
        onMouseUp={resizing ? handleMouseUp : undefined}
        onMouseLeave={resizing ? handleMouseUp : undefined}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead style={{ width: `${columnWidths.image}px` }}>Image</TableHead>
              <SortableHeader field="name" width={columnWidths.name} columnKey="name">
                Name
              </SortableHeader>
              <SortableHeader field="category" width={columnWidths.category} columnKey="category">
                Category
              </SortableHeader>
              <SortableHeader field="city" width={columnWidths.location} columnKey="location">
                Location
              </SortableHeader>
              <SortableHeader field="rating" width={columnWidths.rating} columnKey="rating">
                Rating
              </SortableHeader>
              <SortableHeader field="review_count" width={columnWidths.reviews} columnKey="reviews">
                Reviews
              </SortableHeader>
              <TableHead style={{ width: `${columnWidths.status}px` }}>Status</TableHead>
              <TableHead className="w-[50px]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedSalons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No merchants found
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedSalons.map((salon) => (
                <TableRow key={salon.id}>
                  <TableCell style={{ width: `${columnWidths.image}px` }}>
                    <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      {salon.cover_image ? (
                        <Image
                          src={salon.cover_image}
                          alt={salon.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                          -
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell style={{ width: `${columnWidths.name}px`, maxWidth: `${columnWidths.name}px` }}>
                    <div className="min-w-0">
                      <p className="font-medium truncate">{salon.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {salon.slug}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell style={{ width: `${columnWidths.category}px` }}>
                    {salon.category_name ? (
                      <Badge variant="secondary" className="truncate max-w-full">
                        {salon.category_name}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell style={{ width: `${columnWidths.location}px`, maxWidth: `${columnWidths.location}px` }}>
                    <div className="text-sm min-w-0">
                      <p className="truncate">{salon.city || salon.district || '-'}</p>
                      <p className="text-muted-foreground truncate text-xs">
                        {salon.address}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell style={{ width: `${columnWidths.rating}px` }}>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                      <span className="font-medium">{salon.rating.toFixed(1)}</span>
                    </div>
                  </TableCell>
                  <TableCell style={{ width: `${columnWidths.reviews}px` }}>
                    <span className="text-muted-foreground">{salon.review_count}</span>
                  </TableCell>
                  <TableCell style={{ width: `${columnWidths.status}px` }}>
                    <div className="flex flex-wrap gap-1">
                      {salon.featured && (
                        <Badge variant="default" className="text-xs">Featured</Badge>
                      )}
                      {salon.verified && (
                        <Badge variant="outline" className="border-green-500 text-green-500 text-xs">
                          Verified
                        </Badge>
                      )}
                      {!salon.featured && !salon.verified && (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/salon/${salon.slug}`} target="_blank">
                            <ExternalLink className="h-4 w-4 mr-2" />
                            View
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/merchants/${salon.id}`}>
                            <Pencil className="h-4 w-4 mr-2" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive focus:text-destructive"
                          onClick={() => setDeleteId(salon.id)}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Merchant</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this merchant? This will also delete all related data including reviews, images, and services. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
