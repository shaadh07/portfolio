
import ProjectContentSection from './ProjectContentSection'

export default function ProjectSolution(props) {
  return (
    <ProjectContentSection
      {...props}
      title="Project solution"
      description="Explain how your project addresses the problem and achieves its objectives."
      headingField="solution_heading"
      descriptionField="solution_description"
      placeholder="Describe your solution, implementation approach, architecture and technical decisions..."
    />
  )
}
