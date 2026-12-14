
import ProjectContentSection from './ProjectContentSection'

export default function ProjectOverview(props) {
  return (
    <ProjectContentSection
      {...props}
      title="Project overview"
      description="Describe your project and its core functionality."
      headingField="overview_heading"
      descriptionField="overview_description"
      placeholder="Describe your project, its purpose, target audience and core functionality..."
    />
  )
}
