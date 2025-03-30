import axios, { AxiosRequestConfig } from 'axios'
import {
  FluxImagePage,
  ImagePageList,
  ImagePageSearchResult,
  ImagePageTag,
} from '@/types/blocks/image'
import { User } from '@/types/user'
import { getUserInfo } from "@/services/user";
import { getUserCredits } from "@/services/credit";
// import fs from 'fs/promises'
// import path from 'path'
// import crypto from 'crypto'

const BACKEND_URL = process.env.BACKEND_URL

export class UnauthorizedError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'UnauthorizedError'
  }
}

function getCachePath(key: string): string {
  return key
  // const hash = crypto.createHash('md5').update(key).digest('hex')
  // const [dir1, dir2, ...rest] = [
  //   hash.slice(0, 2),
  //   hash.slice(2, 4),
  //   hash.slice(4),
  // ]
  // return path.join(process.cwd(), '.cache', dir1, dir2, rest.join(''))
}

async function getCacheFile(key: string): Promise<string | null> {
  return null
  // try {
  //   const filepath = getCachePath(key)
  //   const content = await fs.readFile(filepath, 'utf-8')
  //   const data = JSON.parse(content)

  //   if (data.expiry && data.expiry < Date.now()) {
  //     await fs.unlink(filepath)
  //     return null
  //   }

  //   return data.value
  // } catch {
  //   return null
  // }
}

async function setCacheFile(
  key: string,
  value: string,
  ttlSeconds: number = 7 * 24 * 60 * 60
): Promise<void> {
  const filepath = getCachePath(key)
  const data = {
    value,
    expiry: Date.now() + ttlSeconds * 1000,
  }

  // await fs.mkdir(path.dirname(filepath), { recursive: true })
  // await fs.writeFile(filepath, JSON.stringify(data))
}

export async function authedFetch<T>(
  url: string,
  options: AxiosRequestConfig = {}
): Promise<T> {
  const user = await getUserInfo()
  const userEmail = user?.email
  const headers = {
    ...options.headers,
    Authorization: `Bearer ${process.env.BACKEND_API_KEY}`,
    'x-authed-user-email': userEmail,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  }
  const axiosConfig = {
    method: options.method || 'GET',
    url: `${BACKEND_URL}${url}`,
    headers,
    data: options.data
  }
  try {
    const response = await axios(axiosConfig)
    return response.data
  } catch (error) {
    // console.log('axios error config:', error, axiosConfig)
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      throw new UnauthorizedError('Unauthorized access')
    } else if (
      axios.isAxiosError(error) &&
      error.response &&
      error.response.status &&
      error.response.status >= 400 &&
      error.response.status < 500
    ) {
      throw error
    } else {
      console.error('Error in authedFetch:', error)
      throw error
    }
  }
}

interface ApiError {
  response?: {
    status: number
  }
}

export async function getImageTagBySlug(
  slug: string,
  pageSize: number = 12,
  page: number = 1
): Promise<ImagePageTag | undefined> {
  try {
    return (await authedFetch(
      `/api/tags/${slug}/?page=${page}&page_size=${pageSize}`
    )) as ImagePageTag
  } catch (error: unknown) {
    const apiError = error as ApiError
    console.error(`Tag not found: ${slug}`)
    if (apiError?.response?.status !== 404) {
      console.error(`Error fetching tag: ${slug}`, error)
    }
  }
  return undefined
}

export async function getImagePageBySlug(
  slug: string
): Promise<FluxImagePage | undefined> {
  try {
    return (await authedFetch(`/api/images/${slug}/`)) as FluxImagePage
  } catch (error: unknown) {
    const apiError = error as ApiError
    if (apiError?.response?.status === 404) {
      console.log(`Image not found: ${slug}`)
    } else {
      console.error(`Error fetching image: ${slug}`, error)
    }
  }
  return undefined
}

export async function searchImagePagesByText(
  description: string,
  limit: number = 0
): Promise<ImagePageSearchResult[]> {
  const cacheKey = `search:${description}:${limit}`

  try {
    if (description.length <= 50) {
      const cachedResult = await getCacheFile(cacheKey)
      if (cachedResult) {
        return JSON.parse(cachedResult)
      }
    }

    const result = (await authedFetch('/api/search/', {
      method: 'POST',
      data: { q: description, limit: limit || 12 },
    })) as ImagePageSearchResult[]

    if (description.length <= 50) {
      await setCacheFile(cacheKey, JSON.stringify(result))
    }

    return result
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error
    }
    console.error('Error searching image pages by text:', error)
    throw error
  }
}

export async function getGoodImagePages(
  limit: number = 0
): Promise<ImagePageSearchResult[]> {
  try {
    const goodWords = [
      'beautiful',
      'pretty',
      'gorgeous',
      'enchanting',
      'alluring',
      'exquisite',
      'vivid',
      'mesmerizing',
      'breathtaking',
      'elegant',
      'ethereal',
      'picturesque',
      'captivating',
      'radiant',
      'stunning',
    ]
    const randomWord = goodWords[Math.floor(Math.random() * goodWords.length)]
    return await searchImagePagesByText(randomWord, limit)
  } catch (error) {
    console.error('Error getting good image pages:', error)
    throw error
  }
}

export async function getImagePageList(
  pageSize: number = 0
): Promise<ImagePageList> {
  try {
    return (await authedFetch(
      '/api/images/' + (pageSize ? `?page_size=${pageSize}` : '')
    )) as ImagePageList
  } catch (error) {
    console.error('Error getting image page list:', error)
    throw error
  }
}

interface ImageCountResponse {
  count: number
  image_count: number
}

export async function getImageCount(): Promise<ImageCountResponse> {
  try {
    return (await authedFetch('/api/image-count/')) as ImageCountResponse
  } catch (error) {
    console.error('Error getting image count:', error)
    throw error
  }
}

interface TaskStatus {
  status: string
  result?: unknown
  error?: string
}

export async function getTaskStatus(taskId: string): Promise<TaskStatus> {
  try {
    return (await authedFetch(`/api/task-status/${taskId}/`)) as TaskStatus
  } catch (error) {
    console.error('Error getting task status:', error)
    throw error
  }
}

export async function getBackendUserInfo(): Promise<User> {
  const user = await getUserInfo()
  if (!user || !user.email || user.email.length === 0) {
    throw new Error('User not logged in')
  }

  try {
    try {
      return (await authedFetch('/api/user/info/')) as User
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        const createResponse = (await authedFetch('/api/user/create/', {
          method: 'POST',
          data: user,
        })) as User

        return createResponse
      }
      throw error
    }
  } catch (e) {
    console.error('Error getting user info:', e)
    throw new Error('Failed to get user info')
  }
}

// interface PurchaseMembershipResponse {
//   message: string
//   user: PublicUser
//   credits: Credit
//   stripe_metadata: {
//     membership_name: string
//     order_no: string
//   }
// }

// export async function purchaseMembership(
//   orderNo: string
// ): Promise<PurchaseMembershipResponse> {
//   try {
//     return (await authedFetch('/api/user/purchase-membership/', {
//       method: 'POST',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       data: {
//         order_no: orderNo,
//       },
//     })) as PurchaseMembershipResponse
//   } catch (error) {
//     console.error('Error purchasing membership:', error)
//     console.error(error)
//     throw error
//   }
// }
