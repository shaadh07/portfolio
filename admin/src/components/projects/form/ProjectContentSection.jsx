
import Card, {
  CardHeader,
  CardContent,
} from '../../ui/Card'

import Input from '../../ui/Input'

import {
  PROJECT_VALIDATION_LIMITS,
} from '../../../validators/projectValidator'

export default function ProjectContentSection({
  title,
  description,
  headingField,
  descriptionField,
  placeholder,
  values,
  errors = {},
  setFieldValue,
  handleBlur,
  isSubmitting = false,
}) {
  const limits = PROJECT_VALIDATION_LIMITS

  const content =
    values[descriptionField] ?? ''

  const error = errors[descriptionField]

  const errorId = `${descriptionField}-error`
  const counterId = `${descriptionField}-counter`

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
          {title}
        </h2>

        <p className="mt-1 text-sm text-muted">
          {description}
        </p>
      </CardHeader>

      <CardContent className="space-y-5">

        {/* Section heading */}

        <Input
          id={headingField}
          name={headingField}
          label="Section heading"
          value={values[headingField] ?? ''}
          error={errors[headingField]}
          maxLength={limits.heading}
          onChange={(event) =>
            setFieldValue(
              headingField,
              event.target.value
            )
          }
          onBlur={() =>
            handleBlur(headingField)
          }
          disabled={isSubmitting}
        />

        {/* Section description */}

        <div>
          <label
            htmlFor={descriptionField}
            className="
              mb-1.5 block text-sm
              font-medium text-foreground
            "
          >
            Description
          </label>

          <textarea
            id={descriptionField}
            name={descriptionField}
            value={content}
            placeholder={placeholder}
            rows={6}
            maxLength={limits.description}
            disabled={isSubmitting}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error
                ? `${errorId} ${counterId}`
                : counterId
            }
            onChange={(event) =>
              setFieldValue(
                descriptionField,
                event.target.value
              )
            }
            onBlur={() =>
              handleBlur(descriptionField)
            }
            className={`
              block min-h-36 w-full
              resize-y rounded-control
              glass-input border
              px-3 py-3 text-sm
              leading-relaxed
              text-foreground
              outline-none
              transition-colors
              placeholder:text-muted
              focus:ring-2
              disabled:opacity-50
              ${
                error
                  ? 'border-danger focus:border-danger focus:ring-danger/15'
                  : 'border-border focus:border-primary focus:ring-primary/15'
              }
            `}
          />

          {/* Validation error */}

          {error && (
            <p
              id={errorId}
              role="alert"
              className="mt-1.5 text-xs text-danger"
            >
              {error}
            </p>
          )}

          {/* Character counter */}

          <div
            className="
              mt-2 flex flex-wrap
              items-center justify-between
              gap-2
            "
          >
            <span className="text-xs text-muted">
              Plain text description
            </span>

            <span
              id={counterId}
              className={`
                text-xs tabular-nums
                ${
                  content.length >= limits.description
                    ? 'text-warning'
                    : 'text-muted'
                }
              `}
            >
              {content.length.toLocaleString()}
              {' / '}
              {limits.description.toLocaleString()}
              {' characters'}
            </span>
          </div>
        </div>

      </CardContent>
    </Card>
  )
}
