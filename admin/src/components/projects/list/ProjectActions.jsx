import {
  useState,
  useEffect,
  useRef,
} from 'react'

import { createPortal } from 'react-dom'

import {
  generatePath,
  useNavigate,
} from 'react-router-dom'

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

/* ========================================
   PROJECT ACTIONS
======================================== */

export default function ProjectActions({
  project,
  showLabel = false,
  onChanged,
}) {
  const navigate = useNavigate()

  const triggerRef = useRef(null)

  const [open, setOpen] = useState(false)

  const [loading, setLoading] = useState(false)

  const [position, setPosition] = useState({})

  /* ========================================
     DROPDOWN POSITIONING
  ======================================== */

  function toggleMenu() {
    if (loading) return

    if (open) {
      setOpen(false)
      return
    }

    if (!triggerRef.current) return

    const rect =
      triggerRef.current.getBoundingClientRect()

    const menuWidth = 208

    const menuHeight = 160

    const spacing = 8

    const spaceBelow =
      window.innerHeight - rect.bottom

    const spaceAbove = rect.top

    const openUpward =
      spaceBelow < menuHeight + spacing &&
      spaceAbove > spaceBelow

    const availableHeight = Math.max(
      0,
      (openUpward ? spaceAbove : spaceBelow) -
        spacing * 2
    )

    setPosition({
      left: Math.max(
        spacing,
        Math.min(
          rect.right - menuWidth,
          window.innerWidth - menuWidth - spacing
        )
      ),

      top: openUpward
        ? undefined
        : rect.bottom + spacing,

      bottom: openUpward
        ? window.innerHeight - rect.top + spacing
        : undefined,

      width: menuWidth,

      maxWidth: 'calc(100vw - 16px)',

      maxHeight: availableHeight,
    })

    setOpen(true)
  }

  /* ========================================
     CLOSE DROPDOWN
  ======================================== */

  useEffect(() => {
    if (!open) return

    function closeMenu() {
      setOpen(false)
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeMenu()

        triggerRef.current
          ?.querySelector('button')
          ?.focus()
      }
    }

    function handleScroll(event) {
      if (
        event.target?.closest?.(
          '[data-project-menu]'
        )
      ) {
        return
      }

      closeMenu()
    }

    window.addEventListener(
      'resize',
      closeMenu
    )

    window.addEventListener(
      'scroll',
      handleScroll,
      true
    )

    document.addEventListener(
      'keydown',
      handleKeyDown
    )

    return () => {
      window.removeEventListener(
        'resize',
        closeMenu
      )

      window.removeEventListener(
        'scroll',
        handleScroll,
        true
      )

      document.removeEventListener(
        'keydown',
        handleKeyDown
      )
    }
  }, [open])

  /* ========================================
     EDIT PROJECT
  ======================================== */

  function handleEdit() {
    navigate(
      generatePath(
        ROUTES.PROJECT_EDIT,
        {
          id: project.id,
        }
      )
    )
  }

  /* ========================================
     EXECUTE PROJECT ACTION
  ======================================== */

  async function executeAction(action) {
    if (loading) return

    setLoading(true)
    setOpen(false)

    try {
      await action()

      await onChanged?.()

    } catch (error) {
      console.error(
        'Project action failed:',
        error
      )

      window.alert(
        error?.message ||
        'Unable to complete the action.'
      )

    } finally {
      setLoading(false)
    }
  }

  /* ========================================
     PUBLISH PROJECT
  ======================================== */

  function handlePublish() {
    executeAction(async () => {
      const details =
        await getProjectById(project.id)

      if (!details) {
        throw new Error(
          'Project not found.'
        )
      }

      const validation =
        validateProject(details)

      if (!validation.isValid) {
        throw new Error(
          'Complete the required project details before publishing.'
        )
      }

      await publishProject(project.id)
    })
  }

  /* ========================================
     UNPUBLISH PROJECT
  ======================================== */

  function handleUnpublish() {
    executeAction(() =>
      unpublishProject(project.id)
    )
  }

  /* ========================================
     FEATURE PROJECT
  ======================================== */

  function handleFeatured() {
    executeAction(() =>
      setProjectFeatured(
        project.id,
        !project.is_featured
      )
    )
  }

  /* ========================================
     DELETE PROJECT
  ======================================== */

  function handleDelete() {
    if (loading) return

    setOpen(false)

    const confirmed = window.confirm(
      `Permanently delete "${project.title}"? This action cannot be undone.`
    )

    if (!confirmed) return

    executeAction(() =>
      deleteProject(project.id)
    )
  }

  /* ========================================
     SHARED ACTION STYLES
  ======================================== */

  const actionButtonClass = `
    shrink-0
    bg-white/[0.035]!
    text-secondary
    transition-colors duration-100
    hover:bg-white/[0.09]!
    hover:border-border-strong
    hover:text-foreground
  `

  const menuItemClass = `
    flex w-full items-center gap-2.5
    rounded-control px-3 py-2
    text-left text-xs font-medium
    transition-colors duration-100
    enabled:hover:bg-white/[0.07]
    focus-visible:bg-white/[0.07]
    disabled:cursor-not-allowed
    disabled:opacity-40
  `

  /* ========================================
     ACTION INTERFACE
  ======================================== */

  return (
    <div className="relative flex items-center gap-2">

      {/* Edit Button */}

      <Button
        variant="outline"
        size="sm"
        icon={Pencil}
        disabled={loading}
        onClick={handleEdit}
        aria-label={`Edit ${project.title}`}
        className={actionButtonClass}
      >
        {showLabel ? 'Edit project' : 'Edit'}
      </Button>

      {/* More Actions */}

      <div ref={triggerRef}>

        <Button
          variant="outline"
          size="sm"
          icon={MoreHorizontal}
          loading={loading}
          aria-label="Project actions"
          aria-expanded={open}
          onClick={toggleMenu}
          className={`
            ${actionButtonClass}
            h-8! w-8! px-0!

            ${
              open
                ? 'bg-white/[0.09]! border-border-strong'
                : ''
            }
          `}
        />

      </div>

      {/* Dropdown Portal */}

      {open &&
        createPortal(
          <>

            {/* Outside Click Area */}

            <button
              type="button"
              className="
                fixed inset-0 z-[100]
                cursor-default bg-transparent
              "
              aria-label="Close project actions"
              tabIndex={-1}
              onClick={() => {
                setOpen(false)

                triggerRef.current
                  ?.querySelector('button')
                  ?.focus()
              }}
            />

            {/* Dropdown Container */}

            <div
              data-project-menu
              role="group"
              aria-label="Project actions"
              style={position}
              className="
                fixed z-[101]
                overflow-y-auto
                rounded-control
                border border-border
                bg-[#303036]
                p-1.5 text-foreground
                shadow-dropdown
              "
            >

              {/* Publishing Action */}

              {project.is_published ? (

                <button
                  type="button"
                  className={menuItemClass}
                  onClick={handleUnpublish}
                >

                  <EyeOff
                    size={15}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                  Unpublish

                </button>

              ) : (

                <button
                  type="button"
                  className={menuItemClass}
                  onClick={handlePublish}
                >

                  <Globe
                    size={15}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />

                  Publish

                </button>

              )}

              {/* Featured Action */}

              <button
                type="button"
                className={menuItemClass}
                disabled={!project.is_published}
                onClick={handleFeatured}
              >

                <Star
                  size={15}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />

                {project.is_featured
                  ? 'Remove featured'
                  : 'Mark as featured'}

              </button>

              {/* Divider */}

              <div className="my-1 border-t border-border" />

              {/* Delete Action */}

              <button
                type="button"
                className={`
                  ${menuItemClass}
                  text-danger
                  enabled:hover:bg-danger-light!
                `}
                onClick={handleDelete}
              >

                <Trash2
                  size={15}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />

                Delete project

              </button>

            </div>

          </>,
          document.body
        )}

    </div>
  )
}
