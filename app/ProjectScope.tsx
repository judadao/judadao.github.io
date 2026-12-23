import { useLanguage } from './language';
import type { Project } from './profile';

export default function ProjectScope({ project, inVillage = false }: { project: Project; inVillage?: boolean }) {
  const { t } = useLanguage();
  const Heading = inVillage ? 'h4' : 'h3';
  return (
    <>
      <dl className={inVillage ? 'responsibilities' : undefined}>
        {project.responsibilities.map(([label, description]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      {project.examples && (
        <section className="project-examples">
          <Heading>{t('架構設計實例', 'Architecture example')}</Heading>
          {project.examples.map(([title, text]) => (
            <p key={title}>
              <strong>{title}</strong>
              {text}
            </p>
          ))}
        </section>
      )}
    </>
  );
}
