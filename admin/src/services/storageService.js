
import { supabase } from '../lib/supabase'

import {
  PROJECT_MEDIA_BUCKET,
  MAX_PROJECT_IMAGE_SIZE,
  ALLOWED_PROJECT_IMAGE_TYPES,
  PROJECT_IMAGE_EXTENSIONS,
  PROJECT_IMAGE_URL_EXPIRY,
} from '../constants/project'

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function getBucket() {
  return supabase.storage.from(
    PROJECT_MEDIA_BUCKET
  )
}

/* ==========================================
   Internal Validation
========================================== */

function validateProjectId(projectId) {
  if (
    typeof projectId !== 'string' ||
    !UUID_PATTERN.test(projectId)
  ) {
    throw new Error('Invalid project ID.')
  }
}

function validateStoragePath(path) {
  if (typeof path !== 'string') {
    throw new Error('Invalid image storage path.')
  }

  const parts = path.split('/')

  if (parts.length !== 3) {
    throw new Error('Invalid image storage path.')
  }

  const [projectId, category, filename] = parts

  const [imageId, extension, ...extra] =
    filename.split('.')

  if (
    !UUID_PATTERN.test(projectId) ||
    !['cover', 'gallery'].includes(category) ||
    !UUID_PATTERN.test(imageId) ||
    !['jpg', 'png', 'webp', 'avif'].includes(extension) ||
    extra.length > 0
  ) {
    throw new Error('Invalid image storage path.')
  }
}

function validateExpiry(expiresIn) {
  if (
    !Number.isInteger(expiresIn) ||
    expiresIn <= 0 ||
    expiresIn > PROJECT_IMAGE_URL_EXPIRY
  ) {
    throw new Error('Invalid URL expiry.')
  }
}

/* ==========================================
   Image Validation
========================================== */

export function validateProjectImage(file) {
  if (!(file instanceof File)) {
    throw new Error('Please select an image.')
  }

  if (file.size === 0) {
    throw new Error('The selected file is empty.')
  }

  if (
    !ALLOWED_PROJECT_IMAGE_TYPES.includes(
      file.type
    )
  ) {
    throw new Error(
      'Only JPEG, PNG, WebP and AVIF images are allowed.'
    )
  }

  if (file.size > MAX_PROJECT_IMAGE_SIZE) {
    throw new Error(
      'Image size must not exceed 5 MB.'
    )
  }

  return true
}

/* ==========================================
   Generate Unique Storage Path
========================================== */

export function generateProjectImagePath(
  projectId,
  file,
  category = 'gallery'
) {
  validateProjectId(projectId)
  validateProjectImage(file)

  if (
    category !== 'cover' &&
    category !== 'gallery'
  ) {
    throw new Error('Invalid image category.')
  }

  const extension =
    PROJECT_IMAGE_EXTENSIONS[file.type]

  const imageId = crypto.randomUUID()

  return (
    `${projectId}/${category}/` +
    `${imageId}.${extension}`
  )
}

/* ==========================================
   Upload Project Image
========================================== */

export async function uploadProjectImage(
  projectId,
  file,
  category = 'gallery'
) {
  const path = generateProjectImagePath(
    projectId,
    file,
    category
  )

  const { data, error } = await getBucket()
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    })

  if (error) throw error

  return {
    storagePath: data.path,
    fileName: file.name,
    fileSize: file.size,
    mimeType: file.type,
  }
}

/* ==========================================
   Upload Cover Image
========================================== */

export async function uploadCoverImage(
  projectId,
  file
) {
  return uploadProjectImage(
    projectId,
    file,
    'cover'
  )
}

/* ==========================================
   Upload Gallery Image
========================================== */

export async function uploadGalleryImage(
  projectId,
  file
) {
  return uploadProjectImage(
    projectId,
    file,
    'gallery'
  )
}

/* ==========================================
   Generate Temporary Image URL
========================================== */

export async function getProjectImageUrl(
  path,
  expiresIn = PROJECT_IMAGE_URL_EXPIRY
) {
  validateStoragePath(path)
  validateExpiry(expiresIn)

  const { data, error } = await getBucket()
    .createSignedUrl(path, expiresIn)

  if (error) throw error

  return data.signedUrl
}

/* ==========================================
   Generate Multiple Temporary Image URLs
========================================== */

export async function getProjectImageUrls(
  paths,
  expiresIn = PROJECT_IMAGE_URL_EXPIRY
) {
  if (!Array.isArray(paths)) {
    throw new Error(
      'Image paths must be an array.'
    )
  }

  validateExpiry(expiresIn)

  const uniquePaths = [...new Set(paths)]

  if (uniquePaths.length === 0) {
    return {}
  }

  uniquePaths.forEach(validateStoragePath)

  const { data, error } = await getBucket()
    .createSignedUrls(
      uniquePaths,
      expiresIn
    )

  if (error) throw error

  const urls = {}

  for (const item of data ?? []) {
    if (item.error || !item.signedUrl) {
      throw new Error(
        `Unable to retrieve image: ${item.path}`
      )
    }

    urls[item.path] = item.signedUrl
  }

  return urls
}

/* ==========================================
   Delete One Image
========================================== */

export async function deleteProjectImage(path) {
  validateStoragePath(path)

  const { data, error } = await getBucket()
    .remove([path])

  if (error) throw error

  return data
}

/* ==========================================
   Delete Multiple Images
========================================== */

export async function deleteProjectImages(paths) {
  if (!Array.isArray(paths)) {
    throw new Error(
      'Image paths must be an array.'
    )
  }

  const uniquePaths = [...new Set(paths)]

  if (uniquePaths.length === 0) {
    return []
  }

  uniquePaths.forEach(validateStoragePath)

  const { data, error } = await getBucket()
    .remove(uniquePaths)

  if (error) throw error

  return data
}

/* ==========================================
   List Project Images
========================================== */

export async function listProjectImages(
  projectId,
  category = 'gallery'
) {
  validateProjectId(projectId)

  if (
    category !== 'cover' &&
    category !== 'gallery'
  ) {
    throw new Error('Invalid image category.')
  }

  const files = []
  const limit = 100

  let offset = 0

  while (true) {
    const { data, error } = await getBucket()
      .list(`${projectId}/${category}`, {
        limit,
        offset,
        sortBy: {
          column: 'name',
          order: 'asc',
        },
      })

    if (error) throw error

    const page = data ?? []

    files.push(
      ...page
        .filter((file) => file.id)
        .map((file) => ({
          ...file,
          storagePath:
            `${projectId}/${category}/${file.name}`,
        }))
    )

    if (page.length < limit) {
      break
    }

    offset += limit
  }

  return files
}
