import { BriefcaseBusiness, Building2, Landmark, BookOpen } from "lucide-react";
import { useTranslation } from "react-i18next";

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

export default function ExamCover({ image, images, title, index = 0 }) {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage === "si" ? "si" : "en";
  const selectedImage = images?.[language] || image || images?.en || images?.si;
  if (selectedImage)
    return (
      <img
        className="uploaded-cover"
        src={selectedImage}
        alt={title}
        loading="lazy"
      />
    );
  const theme = themes.find(({ pattern }) => pattern.test(title || ""));
  if (theme) {
    return <img src={theme.image} alt={title} loading="lazy" />;
  }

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
