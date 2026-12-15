
import {
  GitBranch,
  Globe,
  ExternalLink,
  Info,
} from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../../ui/Card'

import Input from '../../ui/Input'

import {
  PROJECT_VALIDATION_LIMITS,
  isValidProjectUrl,
} from '../../../validators/projectValidator'

/* ==========================================
   Project Links Component
========================================== */

export default function ProjectLinks({
  values,
  errors = {},
  setFieldValue,
  handleBlur,
  isSubmitting = false,
}) {
  const limits = PROJECT_VALIDATION_LIMITS

  function fieldProps(field) {
    return {
      id: field,
      name: field,
      value: values[field] ?? '',
      error: errors[field],
      maxLength: limits.url,
      disabled: isSubmitting,
      type: 'url',
      autoComplete: 'off',
      spellCheck: false,
      onChange: (event) =>
        setFieldValue(
          field,
          event.target.value
        ),
      onBlur: () => handleBlur(field),
    }
  }

  /* Check whether a link can be opened safely */

  function canOpenLink(value) {
    return (
      Boolean(value?.trim()) &&
      isValidProjectUrl(value)
    )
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
          Project links
        </h2>

        <p className="mt-1 text-sm text-muted">
          Provide links to your source code
          and live project.
        </p>
      </CardHeader>

      <CardContent className="space-y-5">

        {/* GitHub repository */}

        <div>
          <Input
            {...fieldProps('github_url')}
            label="GitHub repository"
            icon={GitBranch}
            placeholder="https://github.com/username/project"
            helperText="Link to the project's source code repository."
          />

          {canOpenLink(values.github_url) && (
            <a
              href={values.github_url.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="
                mt-2 inline-flex items-center
                gap-1.5 text-xs font-medium
                text-primary hover:underline
              "
            >
              <ExternalLink size={13} />
              Open repository
            </a>
          )}
        </div>

        {/* Live project website */}

        <div>
          <Input
            {...fieldProps('live_url')}
            label="Live website"
            icon={Globe}
            placeholder="https://example.com"
            helperText="Link to the deployed project or live demonstration."
          />

          {canOpenLink(values.live_url) && (
            <a
              href={values.live_url.trim()}
              target="_blank"
              rel="noopener noreferrer"
              className="
                mt-2 inline-flex items-center
                gap-1.5 text-xs font-medium
                text-info hover:underline
              "
            >
              <ExternalLink size={13} />
              Open live website
            </a>
          )}
        </div>

        {/* Information message */}

        <div
          className="
            flex items-start gap-3
            rounded-control
            border border-white/60
            bg-white/25 p-3
          "
        >
          <Info
            size={16}
            className="
              mt-0.5 shrink-0 text-muted
            "
            aria-hidden="true"
          />

          <p
            className="
              text-xs leading-relaxed
              text-secondary
            "
          >
            Both links are optional.
            Leave them empty if the project
            is private or not deployed.
          </p>
        </div>

      </CardContent>
    </Card>
  )
}
