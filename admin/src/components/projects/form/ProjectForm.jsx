
import { useEffect } from 'react'
import { CircleAlert, Globe } from 'lucide-react'

import useProjectForm from '../../../hooks/useProjectForm'

import Card, {
  CardHeader,
  CardContent,
} from '../../ui/Card'

import Input from '../../ui/Input'

import PublishingSettings from './PublishingSettings'
import ProjectFormActions from './ProjectFormActions'

import {
  PROJECT_VALIDATION_LIMITS,
} from '../../../validators/projectValidator'

export default function ProjectForm({
  mode = 'create',
  initialValues = {},
  projectId = null,
  onSubmit,
  onCancel,
}) {
  const {
    values,
    errors,
    isDirty,
    isSubmitting,
    submitError,
    setFieldValue,
    handleBlur,
    handleSubmit,
  } = useProjectForm({
    initialValues,
    projectId,
    onSubmit,
  })

  useEffect(() => {
    if (!isDirty && !isSubmitting) return

    function handleBeforeUnload(event) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener(
      'beforeunload',
      handleBeforeUnload
    )

    return () => {
      window.removeEventListener(
        'beforeunload',
        handleBeforeUnload
      )
    }
  }, [isDirty, isSubmitting])

  function handleCancel() {
    if (isSubmitting) return

    if (
      isDirty &&
      !window.confirm(
        'Discard your unsaved changes?'
      )
    ) {
      return
    }

    onCancel?.()
  }

  function fieldProps(field) {
    return {
      id: field,
      name: field,
      value: values[field] ?? '',
      error: errors[field],
      disabled: isSubmitting,
      onChange: (event) =>
        setFieldValue(field, event.target.value),
      onBlur: () => handleBlur(field),
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="mx-auto max-w-4xl space-y-6"
    >
      <Card>
        <CardHeader>
          <h2 className="font-semibold">
            Project information
          </h2>

          <p className="mt-1 text-sm text-muted">
            Add a short description and a link
            to your project.
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          <Input
            {...fieldProps('title')}
            label="Project title"
            placeholder="Enter project title"
            maxLength={PROJECT_VALIDATION_LIMITS.title}
            required
          />

          <div>
            <p className="break-all text-xs text-muted">
              Project slug: {values.slug || 'Not generated yet'}
            </p>

            {errors.slug && (
              <p
                role="alert"
                className="mt-1 text-xs text-danger"
              >
                {errors.slug}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label
              htmlFor="overview_description"
              className="block text-sm font-medium"
            >
              Project description
              <span className="ml-1 text-danger">*</span>
            </label>

            <textarea
              id="overview_description"
              name="overview_description"
              rows={6}
              required
              disabled={isSubmitting}
              value={values.overview_description ?? ''}
              maxLength={
                PROJECT_VALIDATION_LIMITS.description
              }
              placeholder="Describe your project..."
              onChange={(event) =>
                setFieldValue(
                  'overview_description',
                  event.target.value
                )
              }
              onBlur={() =>
                handleBlur('overview_description')
              }
              aria-invalid={
                Boolean(errors.overview_description)
              }
              aria-describedby={
                errors.overview_description
                  ? 'description-error description-count'
                  : 'description-count'
              }
              className={`
                w-full resize-y rounded-control
                glass-input border p-3 text-sm
                leading-relaxed text-foreground
                outline-none transition-colors
                placeholder:text-muted
                focus:ring-2
                disabled:opacity-50
                ${
                  errors.overview_description
                    ? 'border-danger focus:border-danger focus:ring-danger/15'
                    : 'border-border focus:border-primary focus:ring-primary/15'
                }
              `}
            />

            {errors.overview_description && (
              <p
                id="description-error"
                role="alert"
                className="text-xs text-danger"
              >
                {errors.overview_description}
              </p>
            )}

            <p
              id="description-count"
              className="text-right text-xs text-muted"
            >
              {(values.overview_description ?? '').length}
              {' / '}
              {PROJECT_VALIDATION_LIMITS.description}
            </p>
          </div>

          <Input
            {...fieldProps('live_url')}
            label="View project URL"
            type="url"
            icon={Globe}
            placeholder="https://your-project.com"
            maxLength={PROJECT_VALIDATION_LIMITS.url}
            required
            helperText="Visitors will use this link to open your project."
          />
        </CardContent>
      </Card>

      <PublishingSettings
        values={values}
        errors={errors}
        setFieldValue={setFieldValue}
        handleBlur={handleBlur}
        isSubmitting={isSubmitting}
      />

      {submitError && (
        <div
          role="alert"
          className="
            flex items-center gap-3
            rounded-panel border border-danger/20
            bg-danger-light p-4 text-sm text-danger
          "
        >
          <CircleAlert size={18} className="shrink-0" />
          {submitError}
        </div>
      )}

      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-sm text-danger">
          Please correct the highlighted fields before saving.
        </p>
      )}

      <ProjectFormActions
        mode={mode}
        isDirty={isDirty}
        isSubmitting={isSubmitting}
        onCancel={handleCancel}
      />
    </form>
  )
}
