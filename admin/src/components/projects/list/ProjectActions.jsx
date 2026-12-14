
import { useState } from 'react'
import { generatePath, useNavigate } from 'react-router-dom'

import {
  Pencil,
  Globe,
  EyeOff,
  Star,
  Trash2,
  MoreHorizontal,
} from 'lucide-react'

import Button from '../../ui/Button'

import { ROUTES } from '../../../constants/routes'

import {
  getProjectById,
  publishProject,
  unpublishProject,
  setProjectFeatured,
  deleteProject,
} from '../../../services/projectService'

import {
  validateProject,
} from '../../../validators/projectValidator'

export default function ProjectActions({
  project,
  showLabel = false,
  onChanged,
}) {
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  function handleEdit() {
    navigate(
      generatePath(ROUTES.PROJECT_EDIT, {
        id: project.id,
      })
    )
  }

  async function executeAction(action) {
    if (loading) return

    setLoading(true)
    setOpen(false)

    try {
      await action()
      onChanged?.()
    } catch (error) {
      console.error('Project action failed:', error)

      window.alert(
        error?.message ||
        'Unable to complete the action.'
      )
    } finally {
      setLoading(false)
    }
  }

  function handlePublish() {
    executeAction(async () => {
      const details = await getProjectById(project.id)

      if (!details) {
        throw new Error('Project not found.')
      }

      const validation = validateProject(details)

      if (!validation.isValid) {
        throw new Error(
          'Complete the project title, description and view URL before publishing.'
        )
      }

      await publishProject(project.id)
    })
  }

  function handleUnpublish() {
    executeAction(() =>
      unpublishProject(project.id)
    )
  }

  function handleFeatured() {
    executeAction(() =>
      setProjectFeatured(
        project.id,
        !project.is_featured
      )
    )
  }

  function handleDelete() {
    const confirmed = window.confirm(
      `Permanently delete "${project.title}"? This action cannot be undone.`
    )

    if (!confirmed) return

    executeAction(() =>
      deleteProject(project.id)
    )
  }

  const menuItemClass = `
    flex w-full items-center gap-3
    rounded-control px-3 py-2
    text-left text-sm
    hover:bg-surface-muted
    disabled:cursor-not-allowed
    disabled:opacity-50
  `

  return (
    <div className="relative flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        icon={Pencil}
        disabled={loading}
        onClick={handleEdit}
        aria-label={`Edit ${project.title}`}
      >
        {showLabel ? 'Edit project' : 'Edit'}
      </Button>

      <Button
        variant="outline"
        size="sm"
        icon={MoreHorizontal}
        loading={loading}
        aria-label="Project actions"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      />

      {open && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-30 cursor-default"
            aria-label="Close project actions"
            onClick={() => setOpen(false)}
          />

          <div
            className="
              absolute right-0 top-full z-40
              mt-2 w-48 rounded-panel
              border border-border bg-surface
              p-1 shadow-dropdown
            "
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                setOpen(false)
              }
            }}
          >
            {project.is_published ? (
              <button
                type="button"
                className={menuItemClass}
                onClick={handleUnpublish}
              >
                <EyeOff size={16} />
                Unpublish
              </button>
            ) : (
              <button
                type="button"
                className={menuItemClass}
                onClick={handlePublish}
              >
                <Globe size={16} />
                Publish
              </button>
            )}

            <button
              type="button"
              className={menuItemClass}
              disabled={!project.is_published}
              onClick={handleFeatured}
            >
              <Star size={16} />

              {project.is_featured
                ? 'Remove featured'
                : 'Mark as featured'}
            </button>

            <div className="my-1 border-t border-border" />

            <button
              type="button"
              className={`${menuItemClass} text-danger`}
              onClick={handleDelete}
            >
              <Trash2 size={16} />
              Delete project
            </button>
          </div>
        </>
      )}
    </div>
  )
}
