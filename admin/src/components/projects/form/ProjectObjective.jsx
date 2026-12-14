
import ProjectContentSection from './ProjectContentSection'

export default function ProjectObjective(props) {
  return (
    <ProjectContentSection
      {...props}
      title="Project objective"
      description="Explain the problem your project addresses and its intended goals."
      headingField="objective_heading"
      descriptionField="objective_description"
      placeholder="Describe the problem, project goals and expected outcomes..."
    />
  )
}
