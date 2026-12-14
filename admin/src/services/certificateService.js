
import { supabase } from '../lib/supabase'

const TABLE = 'certificates'
const BUCKET = 'certificates'

const MAX_FILE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
}

export async function getCertificates() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) throw error

  return data ?? []
}

export function validateCertificateFile(file) {
  if (!file || file.size === 0) {
    throw new Error('Select a valid certificate file.')
  }

  if (!ALLOWED_TYPES[file.type]) {
    throw new Error('Only JPG, PNG, WebP and PDF are allowed.')
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Certificate must not exceed 5 MB.')
  }
}

export async function uploadCertificate(file) {
  validateCertificateFile(file)

  const extension = ALLOWED_TYPES[file.type]
  const path = `${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    })

  if (error) throw error

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(path)

  return data.publicUrl
}

export async function removeCertificateFile(url) {
  if (!url) return

  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl('')

  const prefix = data.publicUrl

  if (!url.startsWith(prefix)) return

  const path = url.slice(prefix.length)

  if (!path) return

  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([path])

  if (error) throw error
}

function preparePayload(values) {
  const title = values.title?.trim()
  const issuer = values.issuer?.trim()
  const credentialUrl = values.credential_url?.trim()
  const order = Number(values.display_order)

  if (!title || !issuer) {
    throw new Error('Title and issuer are required.')
  }

  if (
    !Number.isInteger(order) ||
    order < 0 ||
    order > 2147483647
  ) {
    throw new Error('Enter a valid display order.')
  }

  if (credentialUrl) {
    let url

    try {
      url = new URL(credentialUrl)
    } catch {
      throw new Error('Enter a valid credential URL.')
    }

    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      throw new Error('Enter a valid HTTP or HTTPS URL.')
    }
  }

  return {
    title,
    issuer,
    issued_date: values.issued_date || null,
    image_url: values.image_url || null,
    credential_url: credentialUrl || null,
    display_order: order,
    updated_at: new Date().toISOString(),
  }
}

export async function saveCertificate(
  values,
  file = null,
  existing = null
) {
  const payload = preparePayload(values)

  if (!file && !payload.image_url) {
    throw new Error('Upload a certificate file.')
  }

  let uploadedUrl = null
  let savedCertificate

  try {
    if (file) {
      uploadedUrl = await uploadCertificate(file)
      payload.image_url = uploadedUrl
    }

    const query = existing
      ? supabase
          .from(TABLE)
          .update(payload)
          .eq('id', existing.id)
      : supabase
          .from(TABLE)
          .insert({
            ...payload,
            is_published: false,
          })

    const { data, error } = await query
      .select()
      .single()

    if (error) throw error

    savedCertificate = data
  } catch (error) {
    if (uploadedUrl) {
      try {
        await removeCertificateFile(uploadedUrl)
      } catch (cleanupError) {
        console.warn('Upload cleanup failed:', cleanupError)
      }
    }

    throw error
  }

  // Remove the previous file only after saving successfully.
  if (uploadedUrl && existing?.image_url) {
    try {
      await removeCertificateFile(existing.image_url)
    } catch (error) {
      console.warn('Old file cleanup failed:', error)
    }
  }

  return savedCertificate
}

export async function setCertificatePublished(id, published) {
  const { data, error } = await supabase
    .from(TABLE)
    .update({
      is_published: published,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single()

  if (error) throw error

  return data
}

export async function deleteCertificate(certificate) {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq('id', certificate.id)
    .select('id')
    .single()

  if (error) throw error

  try {
    await removeCertificateFile(certificate.image_url)
  } catch (cleanupError) {
    console.warn('Certificate file cleanup failed:', cleanupError)
  }
}

