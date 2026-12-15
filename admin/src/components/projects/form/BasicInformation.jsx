
import { WandSparkles } from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../../ui/Card'

import Input from '../../ui/Input'
import Button from '../../ui/Button'

import {
  PROJECT_TYPES,
  PROJECT_STATUSES,
} from '../../../constants/project'

import {
  PROJECT_VALIDATION_LIMITS,
} from '../../../validators/projectValidator'

/* ==========================================
   Shared Select Field
========================================== */

function SelectField({
  name,
  label,
  value,
  options,
  placeholder,
  error,
  onChange,
  onBlur,
  disabled,
}) {
  const errorId = `${name}-error`

  return (
    <div className="min-w-0">
      <label
        htmlFor={name}
        className="
          mb-1.5 block text-sm
          font-medium text-foreground
        "
      >
        {label}
      </label>

      <select
        id={name}
        name={name}
        value={value ?? ''}
        onChange={(event) =>
          onChange(event.target.value)
        }
        onBlur={onBlur}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error ? errorId : undefined
        }
        className={`
          h-10 w-full rounded-control
          glass-input border px-3
          text-sm text-foreground
          outline-none transition-colors
          focus:ring-2
          disabled:opacity-50
          ${
            error
              ? 'border-danger focus:border-danger focus:ring-danger/15'
              : 'border-border focus:border-primary focus:ring-primary/15'
          }
        `}
      >
        {placeholder && (
          <option value="">
            {placeholder}
          </option>
        )}

        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {option}
          </option>
        ))}
      </select>

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-1.5 text-xs text-danger"
        >
          {error}
        </p>
      )}
    </div>
  )
}

/* ==========================================
   Basic Information Component
========================================== */

export default function BasicInformation({
  values,
  errors = {},
  setFieldValue,
  handleBlur,
  regenerateSlug,
  isSubmitting = false,
}) {
  const limits = PROJECT_VALIDATION_LIMITS

  /* Shared input properties */

  function fieldProps(field) {
    return {
      id: field,
      name: field,
      value: values[field] ?? '',
      error: errors[field],
      onChange: (event) =>
        setFieldValue(
          field,
          event.target.value
        ),
      onBlur: () => handleBlur(field),
      disabled: isSubmitting,
    }
  }

  return (
    <Card>

      {/* Section header */}

      <CardHeader>
        <h2
          className="
            text-base font-semibold
            text-foreground
          "
        >
          Basic information
        </h2>

        <p className="mt-1 text-sm text-muted">
          General information about your project.
        </p>
      </CardHeader>

      <CardContent className="space-y-5">

        {/* Project title */}

        <Input
          {...fieldProps('title')}
          label="Project title"
          placeholder="e.g. Learn It"
          maxLength={limits.title}
          required
        />

        {/* Project slug */}

        <div>
          <div className="flex items-start gap-2">
            <Input
              {...fieldProps('slug')}
              label="Project slug"
              placeholder="e.g. learn-it"
              maxLength={limits.slug}
              wrapperClassName="min-w-0 flex-1"
              required
              autoComplete="off"
              spellCheck={false}
            />

            <Button
              variant="outline"
              icon={WandSparkles}
              className="mt-6"
              onClick={regenerateSlug}
              disabled={
                isSubmitting ||
                !values.title?.trim()
              }
              title="Generate slug from project title"
            >
              Generate
            </Button>
          </div>

          <p className="mt-1.5 text-xs text-muted">
            Unique URL identifier for your project.
            Use lowercase letters, numbers and hyphens.
          </p>
        </div>

        {/* Project subtitle */}

        <Input
          {...fieldProps('subtitle')}
          label="Subtitle"
          placeholder="A short description of your project"
          maxLength={limits.subtitle}
        />

        {/* Project metadata */}

        <div
          className="
            grid grid-cols-1
            gap-5 sm:grid-cols-2
          "
        >

          {/* Project type */}

          <SelectField
            name="project_type"
            label="Project type"
            value={values.project_type}
            options={PROJECT_TYPES}
            placeholder="Select project type"
            error={errors.project_type}
            onChange={(value) =>
              setFieldValue(
                'project_type',
                value
              )
            }
            onBlur={() =>
              handleBlur('project_type')
            }
            disabled={isSubmitting}
          />

          {/* Project year */}

          <Input
            {...fieldProps('project_year')}
            label="Project year"
            type="text"
            inputMode="numeric"
            maxLength={4}
            placeholder="e.g. 2026"
          />

          {/* Project role */}

          <Input
            {...fieldProps('role')}
            label="Role"
            placeholder="e.g. Full Stack Developer"
            maxLength={limits.role}
          />

          {/* Project industry */}

          <Input
            {...fieldProps('industry')}
            label="Industry"
            placeholder="e.g. Education"
            maxLength={limits.industry}
          />

          {/* Project status */}

          <div className="sm:col-span-2">
            <SelectField
              name="project_status"
              label="Project status"
              value={values.project_status}
              options={PROJECT_STATUSES}
              error={errors.project_status}
              onChange={(value) =>
                setFieldValue(
                  'project_status',
                  value
                )
              }
              onBlur={() =>
                handleBlur('project_status')
              }
              disabled={isSubmitting}
            />
          </div>

        </div>
      </CardContent>
    </Card>
  )
}
