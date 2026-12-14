
import { isValidSlug } from '../utils/slug'

export const PROJECT_VALIDATION_LIMITS = {
  title: 150,
  slug: 150,
  subtitle: 300,
  role: 150,
  industry: 150,
  heading: 150,
  description: 10000,
  url: 2048,
}

export function isValidProjectUrl(value) {
  if (!value?.trim()) return true

  try {
    const url = new URL(value.trim())

    return (
      ['http:', 'https:'].includes(url.protocol) &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    )
  } catch {
    return false
  }
}

function validateText(
  value,
  label,
  maxLength,
  required = false
) {
  const text = String(value ?? '').trim()

  if (required && !text) {
    return `${label} is required.`
  }

  if (text.length > maxLength) {
    return `${label} must not exceed ${maxLength} characters.`
  }

  return ''
}

export function validateProjectField(field, value) {
  const limits = PROJECT_VALIDATION_LIMITS

  switch (field) {
    case 'title':
      return validateText(
        value,
        'Project title',
        limits.title,
        true
      )

    case 'slug': {
      const text = String(value ?? '').trim()

      if (!text) {
        return 'Project slug is required.'
      }

      if (text.length > limits.slug) {
        return 'Project slug is too long.'
      }

      if (!isValidSlug(text)) {
        return 'Unable to generate a valid slug from this title.'
      }

      return ''
    }

    case 'overview_description':
      return validateText(
        value,
        'Project description',
        limits.description,
        true
      )

    case 'live_url': {
      const text = String(value ?? '').trim()

      if (!text) {
        return 'Project URL is required.'
      }

      if (text.length > limits.url) {
        return 'Project URL is too long.'
      }

      if (!isValidProjectUrl(text)) {
        return 'Enter a valid HTTP or HTTPS URL.'
      }

      return ''
    }

    case 'display_order': {
      const text = String(value ?? '').trim()
      const order = Number(text)

      if (
        !/^\d+$/.test(text) ||
        !Number.isSafeInteger(order) ||
        order > 2147483647
      ) {
        return 'Enter a valid non-negative integer.'
      }

      return ''
    }

    default:
      return ''
  }
}

export function validateProject(values) {
  const errors = {}

  const fields = [
    'title',
    'slug',
    'overview_description',
    'live_url',
    'display_order',
  ]

  fields.forEach((field) => {
    const error = validateProjectField(
      field,
      values[field]
    )

    if (error) {
      errors[field] = error
    }
  })

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}
