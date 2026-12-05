import i18n from "i18next";
import { initReactI18next } from "react-i18next";
const en = {
  leaderboards: "Leaderboards",
  home: "Home",
  examinations: "Examinations",
  about: "About",
  explore: "Explore examinations",
  tagline: "Prepare smarter. Achieve more.",
  badge: "YOUR NEXT CHAPTER STARTS HERE",
  title: "A little practice.",
  titleAccent: "A bigger future.",
  intro:
    "Build confidence for your next competitive examination. Focused practice, clear feedback, and a better way forward — in Sinhala and English.",
  free: "Free to learn. Built for Sri Lanka.",
  how: "Make every practice count",
  step1: "Find your examination",
  detail1: "Explore examinations and choose a paper that fits your goals.",
  step2: "Practise with purpose",
  detail2: "Work through timed questions in a focused examination space.",
  step3: "Know where you stand",
  detail3: "Review your answers and turn feedback into your next step.",
  preparing: "Your next step starts here",
  preparingText:
    "Explore published examinations and categories. Timed practice papers will follow as the examination engine is implemented.",
  independent:
    "An independent examination preparation platform. Not affiliated with any government examination authority.",
  aboutText:
    "Exam Guru is being built to make competitive examination preparation more accessible across Sri Lanka. No candidate registration, no subscription, and no barriers to getting started.",
  login: "Administrator sign in",
  email: "Email address",
  password: "Password",
  signIn: "Sign in",
  signingIn: "Signing in…",
  adminIntro: "A thoughtful space for better examinations.",
  adminDescription:
    "Manage learning content and help candidates take their next step with confidence.",
  back: "Back to Exam Guru",
  workspace: "Your workspace",
  welcome: "Welcome back",
  foundation: "Administrator foundation is ready",
  foundationText:
    "Your secure session is active. Authorized content managers can manage examinations and categories below. Paper building and analytics are still in development.",
  logout: "Sign out",
  role: "Role",
  loading: "Loading…",
  error: "Something went wrong",
  retry: "Try again",
  notFound: "This page could not be found",
  returnHome: "Return home",
  show: "Show password",
  hide: "Hide password",
};
const si = {
  leaderboards: "ශ්‍රේණිගත කිරීම්",
  home: "මුල් පිටුව",
  examinations: "විභාග",
  about: "අප ගැන",
  explore: "විභාග සොයන්න",
  tagline: "බුද්ධිමත්ව සූදානම් වන්න. වැඩි ජයග්‍රහණ ලබන්න.",
  badge: "ඔබේ අනාගතයට අදම සූදානම් වන්න",
  title: "අද පුහුණුව.",
  titleAccent: "හෙට ජයග්‍රහණය.",
  intro:
    "ඔබේ මීළඟ තරග විභාගයට විශ්වාසයෙන් මුහුණ දෙන්න. සිංහල සහ ඉංග්‍රීසි භාෂාවලින් පුහුණුව ලබා ගන්න.",
  free: "ශ්‍රී ලංකාව වෙනුවෙන්. නොමිලේ ඉගෙන ගන්න.",
  how: "සෑම පුහුණුවකින්ම ඉදිරියට",
  step1: "ඔබේ විභාගය සොයන්න",
  detail1: "ඔබේ අරමුණට ගැළපෙන ප්‍රශ්න පත්‍රයක් තෝරන්න.",
  step2: "අරමුණක් ඇතිව පුහුණු වන්න",
  detail2: "නියමිත කාලයක් තුළ ප්‍රශ්නවලට පිළිතුරු සපයන්න.",
  step3: "ඔබේ ප්‍රගතිය දැනගන්න",
  detail3: "පිළිතුරු සමාලෝචනය කර දැනුම වර්ධනය කරගන්න.",
  preparing: "ඔබේ පුහුණු අවකාශය සකස් වෙමින් පවතී",
  preparingText:
    "ප්‍රකාශිත විභාග සහ කාණ්ඩ සොයන්න. කාල සීමා සහිත පුහුණු ප්‍රශ්න පත්‍ර ඉදිරියේදී එක් කෙරේ.",
  independent: "ස්වාධීන විභාග පුහුණු වේදිකාවකි. රජයේ විභාග ආයතනයක් සමඟ සම්බන්ධ නොවේ.",
  aboutText:
    "ශ්‍රී ලංකාවේ තරග විභාග සඳහා පහසුවෙන් සූදානම් වීමට Exam Guru ගොඩනැගෙමින් පවතී. අපේක්ෂක ලියාපදිංචිය හෝ දායකත්වයක් අවශ්‍ය නොවේ.",
  login: "පරිපාලක පිවිසුම",
  email: "ඊමේල් ලිපිනය",
  password: "මුරපදය",
  signIn: "පිවිසෙන්න",
  signingIn: "පිවිසෙමින්…",
  adminIntro: "වඩා හොඳ විභාග සඳහා අවකාශයක්.",
  adminDescription: "ඉගෙනුම් අන්තර්ගතය කළමනාකරණය කරන්න.",
  back: "Exam Guru වෙත ආපසු",
  workspace: "ඔබේ වැඩ අවකාශය",
  welcome: "නැවත සාදරයෙන් පිළිගනිමු",
  foundation: "පරිපාලක පදනම සූදානම්",
  foundationText:
    "ඔබේ ආරක්ෂිත සැසිය සක්‍රියයි. අවසර ඇති පරිපාලකයන්ට විභාග සහ කාණ්ඩ කළමනාකරණය කළ හැක.",
  logout: "ඉවත් වන්න",
  role: "භූමිකාව",
  loading: "පූරණය වෙමින්…",
  error: "දෝෂයක් ඇති විය",
  retry: "නැවත උත්සාහ කරන්න",
  notFound: "මෙම පිටුව සොයාගත නොහැක",
  returnHome: "මුල් පිටුවට",
  show: "මුරපදය පෙන්වන්න",
  hide: "මුරපදය සඟවන්න",
};
let language = "en";
try {
  language = localStorage.getItem("exam-guru-language") || "en";
} catch {
  /* Storage may be unavailable. */
}
i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, si: { translation: si } },
  lng: ["en", "si"].includes(language) ? language : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem("exam-guru-language", lng);
  } catch {
    /* Nonessential preference. */
  }
});
document.documentElement.lang = i18n.language;
export default i18n;
