'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { SalonImage } from '@/types/database'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
import { Plus, Trash2, Star, GripVertical, Loader2 } from 'lucide-react'
import Image from 'next/image'

interface MerchantImagesProps {
  salonId: string
  images: SalonImage[]
}

export function MerchantImages({ salonId, images: initialImages }: MerchantImagesProps) {
  const router = useRouter()
  const [images, setImages] = useState(initialImages)
  const [newImageUrl, setNewImageUrl] = useState('')
  const [isAdding, setIsAdding] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleAddImage = async () => {
    if (!newImageUrl.trim()) return

    setIsAdding(true)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any as any

    const { data, error } = await supabase
      .from('salon_images')
      .insert({
        salon_id: salonId,
        url: newImageUrl.trim(),
        order: images.length,
        is_cover: images.length === 0,
      })
      .select()
      .single()

    if (error) {
      console.error('Error adding image:', error)
      alert('Failed to add image')
    } else if (data) {
      setImages([...images, data as SalonImage])
      setNewImageUrl('')
    }

    setIsAdding(false)
  }

  const handleDeleteImage = async () => {
    if (!deleteId) return

    setIsDeleting(true)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any

    const { error } = await supabase
      .from('salon_images')
      .delete()
      .eq('id', deleteId)

    if (error) {
      console.error('Error deleting image:', error)
      alert('Failed to delete image')
    } else {
      setImages(images.filter(img => img.id !== deleteId))
    }

    setIsDeleting(false)
    setDeleteId(null)
  }

  const handleSetCover = async (imageId: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const supabase = createClient() as any

    // First, unset all cover images
    await supabase
      .from('salon_images')
      .update({ is_cover: false })
      .eq('salon_id', salonId)

    // Then set the selected one as cover
    const { error } = await supabase
      .from('salon_images')
      .update({ is_cover: true })
      .eq('id', imageId)

    if (error) {
      console.error('Error setting cover image:', error)
    } else {
      setImages(images.map(img => ({
        ...img,
        is_cover: img.id === imageId
      })))

      // Also update the salon's cover_image field
      const coverImage = images.find(img => img.id === imageId)
      if (coverImage) {
        await supabase
          .from('salons')
          .update({ cover_image: coverImage.url })
          .eq('id', salonId)
      }
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Images</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add Image */}
        <div className="flex gap-2">
          <Input
            placeholder="Image URL (https://...)"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            disabled={isAdding}
          />
          <Button onClick={handleAddImage} disabled={isAdding || !newImageUrl.trim()}>
            {isAdding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Images Grid */}
        {images.length === 0 ? (
          <p className="text-center py-8 text-muted-foreground">
            No images added yet. Add your first image above.
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image) => (
              <div
                key={image.id}
                className="relative group aspect-square rounded-lg overflow-hidden bg-muted"
              >
                <Image
                  src={image.url}
                  alt={image.alt || 'Salon image'}
                  fill
                  className="object-cover"
                />

                {/* Cover Badge */}
                {image.is_cover && (
                  <div className="absolute top-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                    Cover
                  </div>
                )}

                {/* Action Buttons (show on hover) */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  {!image.is_cover && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSetCover(image.id)}
                      title="Set as cover"
                    >
                      <Star className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteId(image.id)}
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Image</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this image? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteImage}
                disabled={isDeleting}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  )
}
