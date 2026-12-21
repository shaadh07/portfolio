import { supabase } from '../lib/supabase'

/* ========================================
   CONFIGURATION
======================================== */

const TABLE = 'certificates'

const DETAILS_TABLE = 'certificate_details'

const BUCKET = 'certificates'

const MAX_FILE_SIZE = 5 * 1024 * 1024

const ALLOWED_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
}

const DETAIL_FIELDS = [
  'recipient_name',
  'credential_id',
  'expiry_date',
  'course_duration',
  'completion_period',
  'grade',
  'score',
]

/* ========================================
   NORMALIZE CERTIFICATE DETAILS
======================================== */

function normalizeCertificate(certificate) {
  const {
    certificate_details,
    ...certificateData
  } = certificate

  const details = Array.isArray(
    certificate_details
  )
    ? certificate_details[0]
    : certificate_details

  const normalized = {
    ...certificateData,
  }

  for (const field of DETAIL_FIELDS) {
    normalized[field] = details?.[field] ?? ''
  }

  return normalized
}

/* ========================================
   GET ALL CERTIFICATES
======================================== */

export async function getCertificates() {
  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      *,
      certificate_details (
        recipient_name,
        credential_id,
        expiry_date,
        course_duration,
        completion_period,
        grade,
        score
      )
    `)
    .order('display_order', {
      ascending: true,
    })
    .order('created_at', {
      ascending: false,
    })

  if (error) throw error

  return (data ?? []).map(
    normalizeCertificate
  )
}

/* ========================================
   GET SINGLE CERTIFICATE
======================================== */

export async function getCertificateById(id) {
  if (!id) {
    throw new Error(
      'Certificate ID is required.'
    )
  }

  const { data, error } = await supabase
    .from(TABLE)
    .select(`
      *,
      certificate_details (
        recipient_name,
        credential_id,
        expiry_date,
        course_duration,
        completion_period,
        grade,
        score
      )
    `)
    .eq('id', id)
    .single()

  if (error) throw error

  return normalizeCertificate(data)
}

/* ========================================
   VALIDATE CERTIFICATE FILE
======================================== */

export function validateCertificateFile(file) {
  if (!file || file.size === 0) {
    throw new Error(
      'Select a valid certificate file.'
    )
  }

  if (!Object.hasOwn(ALLOWED_TYPES, file.type)) {
    throw new Error(
      'Only JPG, PNG, WebP and PDF are allowed.'
    )
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      'Certificate must not exceed 5 MB.'
    )
  }
}

/* ========================================
   UPLOAD CERTIFICATE
======================================== */

export async function uploadCertificate(file) {
  validateCertificateFile(file)

  const extension = ALLOWED_TYPES[file.type]

  const path =
    `${crypto.randomUUID()}.${extension}`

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

/* ========================================
   REMOVE CERTIFICATE FILE
======================================== */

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

/* ========================================
   DATA UTILITIES
======================================== */

function optionalText(value) {
  if (value === null || value === undefined) {
    return null
  }

  const text = String(value).trim()

  return text || null
}

function validateDate(value, label) {
  if (!value) return null

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(
      `Enter a valid ${label}.`
    )
  }

  const date = new Date(
    `${value}T00:00:00Z`
  )

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error(
      `Enter a valid ${label}.`
    )
  }

  return value
}

/* ========================================
   VALIDATE CREDENTIAL URL
======================================== */

function validateCredentialUrl(value) {
  const credentialUrl = optionalText(value)

  if (!credentialUrl) return null

  let url

  try {
    url = new URL(credentialUrl)
  } catch {
    throw new Error(
      'Enter a valid credential URL.'
    )
  }

  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error(
      'Enter a valid HTTP or HTTPS URL.'
    )
  }

  return url.href
}

/* ========================================
   PREPARE MAIN CERTIFICATE DATA
======================================== */

function preparePayload(values) {
  const title = optionalText(values.title)

  const issuer = optionalText(values.issuer)

  const order = Number(
    values.display_order ?? 0
  )

  if (!title || !issuer) {
    throw new Error(
      'Certificate title and issuer are required.'
    )
  }

  if (
    !Number.isInteger(order) ||
    order < 0 ||
    order > 2147483647
  ) {
    throw new Error(
      'Enter a valid display order.'
    )
  }

  const issuedDate = validateDate(
    values.issued_date,
    'issue date'
  )

  const credentialUrl = validateCredentialUrl(
    values.credential_url
  )

  return {
    title,
    issuer,
    issued_date: issuedDate,
    image_url: optionalText(values.image_url),
    credential_url: credentialUrl,
    display_order: order,
    updated_at: new Date().toISOString(),
  }
}

/* ========================================
   PREPARE ADDITIONAL DETAILS
======================================== */

function prepareDetailsPayload(values) {
  const details = {}

  for (const field of DETAIL_FIELDS) {
    if (!Object.hasOwn(values, field)) {
      continue
    }

    details[field] =
      field === 'expiry_date'
        ? validateDate(
            values[field],
            'expiry date'
          )
        : optionalText(values[field])
  }

  if (
    values.issued_date &&
    details.expiry_date &&
    details.expiry_date < values.issued_date
  ) {
    throw new Error(
      'Expiry date cannot be earlier than the issue date.'
    )
  }

  return details
}

/* ========================================
   SAVE ADDITIONAL DETAILS
======================================== */

async function saveCertificateDetails(
  certificateId,
  details
) {
  if (!certificateId) {
    throw new Error(
      'Certificate ID is required.'
    )
  }

  if (Object.keys(details).length === 0) {
    return
  }

  const { error } = await supabase
    .from(DETAILS_TABLE)
    .upsert(
      {
        certificate_id: certificateId,
        ...details,
      },
      {
        onConflict: 'certificate_id',
      }
    )

  if (error) throw error
}

/* ========================================
   CREATE OR UPDATE CERTIFICATE
======================================== */

export async function saveCertificate(
  values,
  file = null,
  existing = null
) {
  const payload = preparePayload(values)

  const details = prepareDetailsPayload(
    values
  )

  if (!file && !payload.image_url) {
    throw new Error(
      'Upload a certificate file.'
    )
  }

  let uploadedUrl = null
  let savedCertificate

  /* Save main certificate record */

  try {
    if (file) {
      uploadedUrl = await uploadCertificate(
        file
      )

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
    /* Remove unsuccessful new uploads */

    if (uploadedUrl) {
      try {
        await removeCertificateFile(
          uploadedUrl
        )
      } catch (cleanupError) {
        console.warn(
          'Upload cleanup failed:',
          cleanupError
        )
      }
    }

    throw error
  }

  /* Remove replaced file */

  if (
    uploadedUrl &&
    existing?.image_url &&
    uploadedUrl !== existing.image_url
  ) {
    try {
      await removeCertificateFile(
        existing.image_url
      )
    } catch (error) {
      console.warn(
        'Old certificate cleanup failed:',
        error
      )
    }
  }

  /* Save additional extracted details */

  try {
    await saveCertificateDetails(
      savedCertificate.id,
      details
    )
  } catch (error) {
    console.error(
      'Certificate details save failed:',
      error
    )

    const partialError = new Error(
      'The certificate was saved, but additional details could not be saved. Refresh and edit the existing certificate to retry.'
    )

    partialError.certificateSaved = true

    partialError.certificateId =
      savedCertificate.id

    partialError.cause = error

    throw partialError
  }

  return {
    ...savedCertificate,
    ...details,
  }
}

/* ========================================
   PUBLISH / UNPUBLISH CERTIFICATE
======================================== */

export async function setCertificatePublished(
  id,
  published
) {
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

/* ========================================
   DELETE CERTIFICATE
======================================== */

export async function deleteCertificate(
  certificate
) {
  const { error } = await supabase
    .from(TABLE)
    .delete()
    .eq('id', certificate.id)
    .select('id')
    .single()

  if (error) throw error

  /* Additional details are removed by
     the database ON DELETE CASCADE. */

  try {
    await removeCertificateFile(
      certificate.image_url
    )
  } catch (cleanupError) {
    console.warn(
      'Certificate file cleanup failed:',
      cleanupError
    )
  }
}