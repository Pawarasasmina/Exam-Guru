import { useUiText } from "../locales/ui";
import { usePageMetadata } from "../hooks/usePageMetadata";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../services/api";
const defaults = {
  privacy: [
    "Privacy",
    "Exam Guru uses an anonymous guest cookie to secure your attempts in this browser. We store your nickname, answers, results and examination timestamps. Administrator accounts use a separate authentication cookie. Guest session cookies expire after 90 days. Clearing browser data can prevent you from accessing previous attempts.",
    "Leaderboard participation is optional. If you consent, your nickname, score and completion duration may appear publicly. Guest tokens and private attempt links are never published. Result sharing is voluntary.",
    "We do not use webcam surveillance, invasive device fingerprinting or candidate account registration. Uploaded media is stored with Cloudinary when configured. Administrators can access attempts for platform operation and integrity review. Attempt records are retained for those purposes; automated attempt-record deletion is not currently enabled. Contact the platform administrator about access or deletion requests.",
  ],
  terms: [
    "Terms of use",
    "Exam Guru is an independent examination preparation platform. It is not an official government examination authority and does not guarantee examination success. Original sample/model content must not be presented as genuine official past papers.",
    "Use only content you are authorized to reproduce. Choose an appropriate nickname and do not disrupt the service. Administrators may exclude inappropriate or suspicious leaderboard entries. Guest identities do not verify unique people.",
    "The server controls examination timing and marking. Answers received after the deadline cannot be accepted, including answers buffered while offline. Published paper versions preserve their original marking rules. Free access and platform features may change as the service develops.",
  ],
  about: [
    "About Exam Guru",
    "Prepare smarter. Achieve more. Exam Guru helps Sri Lankan candidates prepare for competitive examinations in Sinhala and English. Discover a paper, practise in a focused environment, and learn from clear feedback.",
    "Candidates do not need accounts. Start with a nickname and choose separately whether to appear on a leaderboard. The platform is independent and is not affiliated with a government examination authority.",
  ],
};
export default function Information({ section }) {
  const ui = useUiText();
  const { i18n } = useTranslation();
  const query = useQuery({
    queryKey: ["public-settings"],
    queryFn: async () => (await api.get("/settings")).data,
  });
  const [heading, ...paragraphs] = defaults[section];
  usePageMetadata(ui(heading));
  return (
    <section className="container section information-page">
      <p className="eyebrow">EXAM GURU</p>
      <h1 className="page-title">
        {i18n.language === "si"
          ? { privacy: "පෞද්ගලිකත්වය", terms: "භාවිත නියමයන්", about: "අප ගැන" }[
              section
            ]
          : heading}
      </h1>
      {query.data?.[section] ? (
        <div className="information-copy">{query.data[section]}</div>
      ) : (
        paragraphs.map((paragraph) => <p key={paragraph}>{ui(paragraph)}</p>)
      )}
      {query.data?.contactEmail && (
        <p>
          {ui("Contact:")}{" "}
          <a href={`mailto:${query.data.contactEmail}`}>
            {query.data.contactEmail}
          </a>
        </p>
      )}
      <Link className="button secondary" to="/examinations">
        {ui("Explore examinations")}
      </Link>
    </section>
  );
}
