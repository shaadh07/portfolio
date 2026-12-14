
import Badge from '../../ui/Badge'

export default function ProjectStatusBadge({
  isPublished = false,
}) {
  return (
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
  )
}
