
import {
  Save,
  CheckCircle2,
  CircleAlert,
  LoaderCircle,
} from 'lucide-react'

import Button from '../../ui/Button'

/* ==========================================
   Project Form Actions
========================================== */

export default function ProjectFormActions({
  mode = 'create',
  isDirty = false,
  isSubmitting = false,
  onCancel,
}) {
  const isCreateMode = mode === 'create'

  const saveLabel = isCreateMode
    ? 'Save draft'
    : 'Save changes'

  return (
    <div
      className="
        sticky bottom-0 z-20
        rounded-panel
        border border-border
        bg-surface
        p-4 shadow-panel
        sm:px-5
      "
    >
      <div
        className="
          flex flex-col gap-4
          sm:flex-row
          sm:items-center
          sm:justify-between
        "
      >

        {/* Form status indicator */}

        <div
          role="status"
          aria-live="polite"
          className="
            flex min-w-0 items-center
            gap-2 text-sm
          "
        >
          {isSubmitting ? (
            <>
              <LoaderCircle
                size={16}
                className="
                  shrink-0 animate-spin
                  text-muted
                "
                aria-hidden="true"
              />

              <span className="text-muted">
                Saving project...
              </span>
            </>
          ) : isDirty ? (
            <>
              <CircleAlert
                size={16}
                className="shrink-0 text-warning"
                aria-hidden="true"
              />

              <span className="text-warning">
                You have unsaved changes.
              </span>
            </>
          ) : (
            <>
              <CheckCircle2
                size={16}
                className="
                  shrink-0
                  text-success
                "
                aria-hidden="true"
              />

              <span className="text-muted">
                {isCreateMode
                  ? 'No changes made.'
                  : 'All changes saved.'}
              </span>
            </>
          )}
        </div>

        {/* Action buttons */}

        <div
          className="
            flex w-full items-center
            gap-3 sm:w-auto
          "
        >

          {/* Cancel */}

          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex-1 sm:flex-none"
          >
            Cancel
          </Button>

          {/* Save project */}

          <Button
            type="submit"
            variant="primary"
            icon={Save}
            loading={isSubmitting}
            disabled={!isDirty || isSubmitting}
            className="flex-1 sm:flex-none"
          >
            {isSubmitting
              ? 'Saving...'
              : saveLabel}
          </Button>

        </div>
      </div>
    </div>
  )
}
