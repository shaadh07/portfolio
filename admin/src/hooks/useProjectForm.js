
import {
  useRef,
  useState,
} from 'react'

import {
  DEFAULT_PROJECT_VALUES,
} from '../constants/project'

import {
  generateSlug,
} from '../utils/slug'

import {
  validateProject,
  validateProjectField,
} from '../validators/projectValidator'

import {
  isSlugAvailable,
} from '../services/projectService'

/* ==========================================
   Initialize Form Values
========================================== */

function initializeValues(initialValues = {}) {
  return structuredClone({
    ...DEFAULT_PROJECT_VALUES,
    ...initialValues,
  })
}

/* ==========================================
   Project Form Hook
========================================== */

export default function useProjectForm({
  initialValues = {},
  projectId = null,
  onSubmit,
} = {}) {
  const [initialSnapshot, setInitialSnapshot] =
    useState(() => initializeValues(initialValues))

  const [values, setValues] = useState(
    () => structuredClone(initialSnapshot)
  )

  const [errors, setErrors] = useState({})

  const [touched, setTouched] = useState({})

  const [isSubmitting, setIsSubmitting] =
    useState(false)

  const [submitError, setSubmitError] =
    useState('')

  const [isSlugEdited, setIsSlugEdited] =
    useState(Boolean(projectId || initialValues.slug))

  const submittingRef = useRef(false)

  /* ========================================
     Unsaved Changes
  ======================================== */

  const isDirty =
    JSON.stringify(values) !==
    JSON.stringify(initialSnapshot)

  /* ========================================
     Clear Field Error
  ======================================== */

  function clearFieldError(field) {
    setErrors((previous) => {
      const next = { ...previous }

      delete next[field]

      return next
    })
  }

  /* ========================================
     Update Field
  ======================================== */

  function setFieldValue(field, value) {
    if (submittingRef.current) return

    setSubmitError('')

    if (field === 'slug') {
      setIsSlugEdited(true)
    }

    setValues((previous) => {
      const next = {
        ...previous,
        [field]: value,
      }

      if (
        field === 'title' &&
        !isSlugEdited
      ) {
        next.slug = generateSlug(value)
      }

      return next
    })

    clearFieldError(field)

    if (
      field === 'title' &&
      !isSlugEdited
    ) {
      clearFieldError('slug')
    }
  }

  /* ========================================
     Field Validation
  ======================================== */

  function handleBlur(field) {
    setTouched((previous) => ({
      ...previous,
      [field]: true,
    }))

    const error = validateProjectField(
      field,
      values[field]
    )

    setErrors((previous) => {
      const next = { ...previous }

      if (error) {
        next[field] = error
      } else {
        delete next[field]
      }

      return next
    })
  }

  /* ========================================
     Regenerate Project Slug
  ======================================== */

  function regenerateSlug() {
    if (submittingRef.current) return

    setValues((previous) => ({
      ...previous,
      slug: generateSlug(previous.title),
    }))

    setIsSlugEdited(false)

    clearFieldError('slug')
    setSubmitError('')
  }

  /* ========================================
     Complete Form Validation
  ======================================== */

  function validateForm() {
    const result = validateProject(values)

    setErrors(result.errors)

    setTouched((previous) => ({
      ...previous,
      ...Object.fromEntries(
        Object.keys(result.errors).map(
          (field) => [field, true]
        )
      ),
    }))

    return result.isValid
  }

  /* ========================================
     Reset Form
  ======================================== */

  function resetForm(nextValues) {
    if (submittingRef.current) return

    const snapshot =
      nextValues === undefined
        ? structuredClone(initialSnapshot)
        : initializeValues(nextValues)

    setInitialSnapshot(snapshot)
    setValues(structuredClone(snapshot))
    setErrors({})
    setTouched({})
    setSubmitError('')

    setIsSlugEdited(
      Boolean(projectId || snapshot.slug)
    )
  }

  /* ========================================
     Form Submission
  ======================================== */

  async function handleSubmit(event) {
    event?.preventDefault()

    if (submittingRef.current) {
      return false
    }

    setSubmitError('')

    if (!validateForm()) {
      return false
    }

    if (typeof onSubmit !== 'function') {
      setSubmitError(
        'Project submission is not configured.'
      )

      return false
    }

    submittingRef.current = true
    setIsSubmitting(true)

    try {
      const payload = structuredClone({
        ...values,
        title: values.title.trim(),
        slug: values.slug.trim(),
      })

      /* Check slug uniqueness */

      const available = await isSlugAvailable(
        payload.slug,
        projectId
      )

      if (!available) {
        setErrors((previous) => ({
          ...previous,
          slug: 'This project slug is already in use.',
        }))

        setTouched((previous) => ({
          ...previous,
          slug: true,
        }))

        return false
      }

      /* Execute supplied save operation */

      await onSubmit(payload)

      /* Mark saved values as clean */

      setValues(structuredClone(payload))

      setInitialSnapshot(
        structuredClone(payload)
      )

      setErrors({})
      setTouched({})

      return true

    
    } catch (error) {
      console.error(
        'Unable to save project:',
        error
      )

      const errorDetails = [
        error?.message,
        error?.details,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      /* Duplicate slug constraint */

      if (
        error?.code === '23505' &&
        /\bslug\b|projects_slug/.test(errorDetails)
      ) {
        setErrors((previous) => ({
          ...previous,
          slug: 'This project slug is already in use.',
        }))

        setTouched((previous) => ({
          ...previous,
          slug: true,
        }))

        return false
      }

      /* Other unique constraint violations */

      if (error?.code === '23505') {
        setSubmitError(
          'A record with the same unique value already exists.'
        )

        return false
      }

      /* Database permission error */

      if (error?.code === '42501') {
        setSubmitError(
          'You do not have permission to save this project.'
        )

        return false
      }

      /* General submission failure */

      setSubmitError(
        'Unable to save project. Please try again.'
      )

      return false

    }
  finally {
        submittingRef.current = false
        setIsSubmitting(false)
      }
    }

  /* ========================================
     Public Hook Interface
  ======================================== */

  return {
    values,
    errors,
    touched,
    isDirty,
    isSubmitting,
    isSlugEdited,
    submitError,
    setFieldValue,
    handleBlur,
    regenerateSlug,
    validateForm,
    resetForm,
    handleSubmit,
  }
}

