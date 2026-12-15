
import {
  Globe,
  Star,
  Info,
} from 'lucide-react'

import Card, {
  CardHeader,
  CardContent,
} from '../../ui/Card'

import Input from '../../ui/Input'
import Badge from '../../ui/Badge'

/* ==========================================
   Publishing Settings Component
========================================== */

export default function PublishingSettings({
  values,
  errors = {},
  setFieldValue,
  handleBlur,
  isSubmitting = false,
}) {
  const isPublished =
    Boolean(values.is_published)

  const isFeatured =
    Boolean(values.is_featured)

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
          Publishing settings
        </h2>

        <p className="mt-1 text-sm text-muted">
          Manage project visibility and
          placement on your portfolio.
        </p>
      </CardHeader>

      <CardContent className="space-y-5">

        {/* Publication status */}

        <div
          className="
            flex flex-wrap items-start
            justify-between gap-3
          "
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-control
                border border-white/60
                bg-white/40
              "
            >
              <Globe
                size={19}
                className="text-secondary"
                aria-hidden="true"
              />
            </div>

            <div>
              <h3 className="text-sm font-medium">
                Publication status
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                {isPublished
                  ? 'This project is visible on your public portfolio.'
                  : 'This project is not visible on your public portfolio.'}
              </p>
            </div>
          </div>

          <Badge
            variant={
              isPublished
                ? 'success'
                : 'default'
            }
            dot
          >
            {isPublished
              ? 'Published'
              : 'Draft'}
          </Badge>
        </div>

        <div className="border-t border-border" />

        {/* Featured project status */}

        <div
          className="
            flex flex-wrap items-start
            justify-between gap-3
          "
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <div
              className="
                flex h-10 w-10 shrink-0
                items-center justify-center
                rounded-control
                bg-surface-muted
              "
            >
              <Star
                size={19}
                aria-hidden="true"
                className={
                  isFeatured
                    ? 'fill-warning text-warning'
                    : 'text-secondary'
                }
              />
            </div>

            <div>
              <h3 className="text-sm font-medium">
                Featured project
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-muted">
                Display this project in the
                homepage featured section.
              </p>
            </div>
          </div>

          <Badge
            variant={
              isFeatured
                ? 'warning'
                : 'default'
            }
          >
            {isFeatured
              ? 'Featured'
              : 'Not featured'}
          </Badge>
        </div>

        <div className="border-t border-border" />

        {/* Display order */}

        <Input
          id="display_order"
          name="display_order"
          label="Display order"
          type="number"
          min={0}
          max={2147483647}
          step={1}
          value={values.display_order ?? 0}
          error={errors.display_order}
          disabled={isSubmitting}
          helperText="Lower numbers appear first when using display order."
          onChange={(event) =>
            setFieldValue(
              'display_order',
              event.target.value
            )
          }
          onBlur={() =>
            handleBlur('display_order')
          }
        />

        {/* Publishing information */}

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
            {isPublished
              ? 'Publication and featured status are managed separately from project content.'
              : 'Projects remain private until published. Publishing and featured controls will be available separately.'}
          </p>
        </div>

      </CardContent>
    </Card>
  )
}
