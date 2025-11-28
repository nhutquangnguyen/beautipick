export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          icon: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          icon?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          icon?: string | null
          created_at?: string
        }
      }
      salons: {
        Row: {
          id: string
          name: string
          slug: string
          description: string | null
          category_id: string | null
          category_name: string | null
          address: string
          city: string | null
          district: string | null
          state: string | null
          country: string | null
          postal_code: string | null
          latitude: number | null
          longitude: number | null
          phone: string | null
          email: string | null
          website: string | null
          google_maps_url: string | null
          source_url: string | null
          place_id: string | null
          rating: number
          review_count: number
          price_range: number
          featured: boolean
          verified: boolean
          cover_image: string | null
          logo: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description?: string | null
          category_id?: string | null
          category_name?: string | null
          address: string
          city?: string | null
          district?: string | null
          state?: string | null
          country?: string | null
          postal_code?: string | null
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          email?: string | null
          website?: string | null
          google_maps_url?: string | null
          source_url?: string | null
          place_id?: string | null
          rating?: number
          review_count?: number
          price_range?: number
          featured?: boolean
          verified?: boolean
          cover_image?: string | null
          logo?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string | null
          category_id?: string | null
          category_name?: string | null
          address?: string
          city?: string | null
          district?: string | null
          state?: string | null
          country?: string | null
          postal_code?: string | null
          latitude?: number | null
          longitude?: number | null
          phone?: string | null
          email?: string | null
          website?: string | null
          google_maps_url?: string | null
          source_url?: string | null
          place_id?: string | null
          rating?: number
          review_count?: number
          price_range?: number
          featured?: boolean
          verified?: boolean
          cover_image?: string | null
          logo?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      salon_images: {
        Row: {
          id: string
          salon_id: string
          url: string
          alt: string | null
          order: number
          is_cover: boolean
          created_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          url: string
          alt?: string | null
          order?: number
          is_cover?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          salon_id?: string
          url?: string
          alt?: string | null
          order?: number
          is_cover?: boolean
          created_at?: string
        }
      }
      service_categories: {
        Row: {
          id: string
          salon_id: string
          name: string
          description: string | null
          order: number
          created_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          name: string
          description?: string | null
          order?: number
          created_at?: string
        }
        Update: {
          id?: string
          salon_id?: string
          name?: string
          description?: string | null
          order?: number
          created_at?: string
        }
      }
      services: {
        Row: {
          id: string
          salon_id: string
          category_id: string | null
          name: string
          description: string | null
          duration_minutes: number | null
          price_from: number | null
          price_to: number | null
          price_currency: string
          featured: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          category_id?: string | null
          name: string
          description?: string | null
          duration_minutes?: number | null
          price_from?: number | null
          price_to?: number | null
          price_currency?: string
          featured?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          salon_id?: string
          category_id?: string | null
          name?: string
          description?: string | null
          duration_minutes?: number | null
          price_from?: number | null
          price_to?: number | null
          price_currency?: string
          featured?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      staff: {
        Row: {
          id: string
          salon_id: string
          name: string
          title: string | null
          bio: string | null
          avatar: string | null
          rating: number
          review_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          name: string
          title?: string | null
          bio?: string | null
          avatar?: string | null
          rating?: number
          review_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          salon_id?: string
          name?: string
          title?: string | null
          bio?: string | null
          avatar?: string | null
          rating?: number
          review_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      opening_hours: {
        Row: {
          id: string
          salon_id: string
          day_of_week: number
          open_time: string | null
          close_time: string | null
          is_closed: boolean
          is_24_hours: boolean
          created_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          day_of_week: number
          open_time?: string | null
          close_time?: string | null
          is_closed?: boolean
          is_24_hours?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          salon_id?: string
          day_of_week?: number
          open_time?: string | null
          close_time?: string | null
          is_closed?: boolean
          is_24_hours?: boolean
          created_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          salon_id: string
          staff_id: string | null
          user_name: string
          user_avatar: string | null
          rating: number
          comment: string | null
          review_time_text: string | null
          reviewed_at: string | null
          source: string | null
          external_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          salon_id: string
          staff_id?: string | null
          user_name: string
          user_avatar?: string | null
          rating: number
          comment?: string | null
          review_time_text?: string | null
          reviewed_at?: string | null
          source?: string | null
          external_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          salon_id?: string
          staff_id?: string | null
          user_name?: string
          user_avatar?: string | null
          rating?: number
          comment?: string | null
          review_time_text?: string | null
          reviewed_at?: string | null
          source?: string | null
          external_id?: string | null
          created_at?: string
        }
      }
      amenities: {
        Row: {
          id: string
          name: string
          icon: string | null
          category: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          icon?: string | null
          category?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          icon?: string | null
          category?: string | null
          created_at?: string
        }
      }
      salon_amenities: {
        Row: {
          salon_id: string
          amenity_id: string
          created_at: string
        }
        Insert: {
          salon_id: string
          amenity_id: string
          created_at?: string
        }
        Update: {
          salon_id?: string
          amenity_id?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// Helper types
export type Category = Database['public']['Tables']['categories']['Row']
export type Salon = Database['public']['Tables']['salons']['Row']
export type SalonImage = Database['public']['Tables']['salon_images']['Row']
export type ServiceCategory = Database['public']['Tables']['service_categories']['Row']
export type Service = Database['public']['Tables']['services']['Row']
export type Staff = Database['public']['Tables']['staff']['Row']
export type OpeningHour = Database['public']['Tables']['opening_hours']['Row']
export type Review = Database['public']['Tables']['reviews']['Row']
export type Amenity = Database['public']['Tables']['amenities']['Row']

// Extended types with relations
export type SalonWithDetails = Salon & {
  category?: Category | null
  images: SalonImage[]
  services: (Service & { category: ServiceCategory | null })[]
  service_categories: ServiceCategory[]
  staff: Staff[]
  opening_hours: OpeningHour[]
  reviews: Review[]
  amenities: Amenity[]
}

// Input type for importing salon data (from your JSON)
export interface SalonImportData {
  url?: string
  name: string
  address: string
  rating?: number
  total_reviews?: number
  phone?: string | null
  website?: string | null
  category?: string
  hours?: unknown
  coordinates?: {
    latitude: number
    longitude: number
  }
  image_urls?: string[]
  reviews?: {
    author: string
    rating: number
    time: string
    text?: string
  }[]
}
