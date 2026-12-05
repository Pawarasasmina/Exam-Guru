import { BriefcaseBusiness, Building2, Landmark, BookOpen } from "lucide-react";

const themes = [
  {
    name: "banking",
    icon: Landmark,
    pattern: /bank/i,
    image: "/bank%20exam.jpeg",
  },
  {
    name: "government",
    icon: Building2,
    pattern: /government|competitive/i,
    image: "/goverment%20exam.jpeg",
  },
  {
    name: "slas",
    icon: BriefcaseBusiness,
    pattern: /slas|administrative/i,
    image: "/slas%20exam.jpeg",
  },
];

export default function ExamCover({ image, title, index = 0 }) {
  const theme = themes.find(({ pattern }) => pattern.test(title || ""));
  if (theme) {
    return <img src={theme.image} alt={title} loading="lazy" />;
  }
  if (image) return <img src={image} alt={title} loading="lazy" />;

  const fallback = themes[index % themes.length];
  const Icon = fallback?.icon || BookOpen;

  return (
    <div
      className={`card-cover editorial-cover cover-${fallback.name}`}
      aria-hidden="true"
    >
      <Icon size={44} strokeWidth={1.25} />
      <span className="cover-rule" />
    </div>
  );
}
