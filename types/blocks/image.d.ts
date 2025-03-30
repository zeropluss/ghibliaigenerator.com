import { User } from '../user'

export interface ImageResponse {
  image_url: string
  image_width: number
  image_height: number
}

export interface FluxImage {
  id: string
  image_url: string
  image_width: number
  image_height: number
  model_name: string
  is_nsfw: boolean
  is_public: boolean
  flux_image_page_slug: string
  flux_image_page_prompt: string
  image_type: string
  image_type_display: string
  title: string
  prompt: string
  description: string
  hearts: number
  is_favorited: boolean
  user?: User
  metadata: any // eslint-disable-line @typescript-eslint/no-explicit-any
  created_at?: string
}

export interface FluxImagePage {
  slug: string
  title: string
  description: string
  prompt?: string
  tags: Array<{ name: string; slug: string }>
  images: FluxImage[]
  created_at?: string
  is_nsfw: boolean
  is_public: boolean
}

export interface ImagePageSearchResult extends FluxImagePage {
  score: number
}

interface ImagePageList {
  count: number
  next: string | null
  previous: string | null
  results: FluxImagePage[]
}

export interface ImagePageTag {
  id: number
  name: string
  slug: string
  title: string
  description: string
  images: ImagePageList
}

export interface CreateImageTask {
  task_id: string
}
