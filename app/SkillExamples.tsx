export default function SkillExamples({ examples }: { examples: [string, string][] }) {
  return (
    <ul className="skill-examples">
      {examples.map(([label, text]) => (
        <li key={label}><strong>{label}</strong> {text}</li>
      ))}
    </ul>
  );
}
