export default function SectionHeading({
  index,
  label,
  title,
  align = "left",
}: {
  index: string;
  label: string;
  title: string;
  align?: "left" | "center";
}) {
  return (
    <div
      className={`mb-14 flex flex-col gap-3 ${
        align === "center" ? "items-center text-center" : "items-start text-left"
      }`}
    >
      <span className="flex items-center gap-2 font-mono text-sm text-blue">
        <span className="text-mist-faint">//</span> {index}
        <span className="text-mist-faint">— {label}</span>
      </span>
      <h2 className="font-display text-3xl font-bold tracking-tight text-mist sm:text-4xl lg:text-5xl">
        {title}
      </h2>
    </div>
  );
}
