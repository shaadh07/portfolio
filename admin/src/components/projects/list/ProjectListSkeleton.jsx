
export default function ProjectListSkeleton({
  rows = 5,
}) {
  return (
    <div
      role="status"
      aria-label="Loading projects"
      className="divide-y divide-border"
    >
      {Array.from(
        { length: rows },
        (_, index) => (
          <div
            key={index}
            className="
              flex animate-pulse
              items-center gap-4
              px-5 py-4
            "
          >
            <div
              className="
                h-12 w-16 shrink-0
                rounded-control
                bg-surface-muted
              "
            />

            <div className="flex-1 space-y-2">
              <div
                className="
                  h-4 w-32
                  rounded
                  bg-surface-muted
                "
              />

              <div
                className="
                  h-3 w-24
                  rounded
                  bg-surface-muted
                "
              />
            </div>

            <div
              className="
                hidden h-4 w-24
                rounded bg-surface-muted
                md:block
              "
            />

            <div
              className="
                h-6 w-20
                rounded-full
                bg-surface-muted
              "
            />

            <div
              className="
                h-8 w-8
                rounded-control
                bg-surface-muted
              "
            />
          </div>
        )
      )}

      <span className="sr-only">
        Loading projects...
      </span>
    </div>
  )
}
