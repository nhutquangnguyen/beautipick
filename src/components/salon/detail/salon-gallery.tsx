'use client'

import { useState } from 'react'
import Image from 'next/image'
import { SalonImage } from '@/types/database'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, X, Grid } from 'lucide-react'

interface SalonGalleryProps {
  images: SalonImage[]
  salonName: string
  coverImage: string | null
}

type ViewMode = 'grid' | 'single'

export function SalonGallery({ images, salonName, coverImage }: SalonGalleryProps) {
  const [showModal, setShowModal] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  // Combine cover image with gallery images
  const allImages = coverImage
    ? [{ id: 'cover', url: coverImage, alt: salonName, order: -1, salon_id: '', created_at: '' }, ...images]
    : images

  const displayImages = allImages.slice(0, 5)
  const hasMore = allImages.length > 5

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % allImages.length)
  }

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + allImages.length) % allImages.length)
  }

  const openSingleView = (index: number) => {
    setCurrentIndex(index)
    setViewMode('single')
  }

  const openGalleryModal = () => {
    setViewMode('grid')
    setShowModal(true)
  }

  if (allImages.length === 0) {
    return (
      <div className="relative h-64 md:h-80 bg-muted flex items-center justify-center">
        <span className="text-muted-foreground">No images available</span>
      </div>
    )
  }

  return (
    <>
      {/* Gallery Grid */}
      <div className="relative h-64 md:h-96 overflow-hidden">
        <div className="grid grid-cols-4 grid-rows-2 gap-1 h-full">
          {/* Main large image */}
          <div
            className="col-span-2 row-span-2 relative cursor-pointer"
            onClick={() => {
              setCurrentIndex(0)
              setViewMode('single')
              setShowModal(true)
            }}
          >
            <Image
              src={displayImages[0].url}
              alt={displayImages[0].alt || salonName}
              fill
              className="object-cover hover:opacity-95 transition-opacity"
              sizes="50vw"
              priority
            />
          </div>

          {/* Smaller images */}
          {displayImages.slice(1, 5).map((image, index) => (
            <div
              key={image.id}
              className="relative cursor-pointer"
              onClick={() => {
                setCurrentIndex(index + 1)
                setViewMode('single')
                setShowModal(true)
              }}
            >
              <Image
                src={image.url}
                alt={image.alt || salonName}
                fill
                className="object-cover hover:opacity-95 transition-opacity"
                sizes="25vw"
              />
              {index === 3 && hasMore && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <Button variant="secondary" size="sm" className="gap-2">
                    <Grid className="h-4 w-4" />
                    +{allImages.length - 5} more
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* View all button */}
        {allImages.length > 1 && (
          <Button
            variant="secondary"
            size="sm"
            className="absolute bottom-4 right-4 gap-2"
            onClick={openGalleryModal}
          >
            <Grid className="h-4 w-4" />
            View all photos
          </Button>
        )}
      </div>

      {/* Fullscreen Modal */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-6xl w-full h-[90vh] p-0 bg-background border-none overflow-hidden">
          {viewMode === 'grid' ? (
            /* Grid View - Show all photos */
            <div className="relative w-full h-full flex flex-col">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-semibold">
                  All Photos ({allImages.length})
                </h2>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowModal(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Photo Grid */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {allImages.map((image, index) => (
                    <div
                      key={image.id}
                      className="relative aspect-square cursor-pointer group rounded-lg overflow-hidden"
                      onClick={() => openSingleView(index)}
                    >
                      <Image
                        src={image.url}
                        alt={image.alt || `${salonName} photo ${index + 1}`}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            /* Single Image View */
            <div className="relative w-full h-full flex items-center justify-center bg-black">
              {/* Header with back button */}
              <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 z-10">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/20 gap-2"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                  Back to gallery
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/20"
                  onClick={() => setShowModal(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {/* Navigation buttons */}
              {allImages.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute left-4 z-10 text-white hover:bg-white/20 h-12 w-12"
                    onClick={prevImage}
                  >
                    <ChevronLeft className="h-8 w-8" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-4 z-10 text-white hover:bg-white/20 h-12 w-12"
                    onClick={nextImage}
                  >
                    <ChevronRight className="h-8 w-8" />
                  </Button>
                </>
              )}

              {/* Image */}
              <div className="relative w-full h-full">
                <Image
                  src={allImages[currentIndex].url}
                  alt={allImages[currentIndex].alt || salonName}
                  fill
                  className="object-contain"
                  sizes="100vw"
                />
              </div>

              {/* Image counter */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white bg-black/50 px-4 py-2 rounded-full text-sm">
                {currentIndex + 1} / {allImages.length}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
