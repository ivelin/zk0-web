export type ArticleStatus = "Published" | "Field note" | "Sim research";

export type Article = {
  href: string;
  title: string;
  date: string;
  summary: string;
  status: ArticleStatus;
  ogImage: string;
};

export const ARTICLES: Article[] = [
  {
    href: "/throw-the-leader-arm-away/",
    title: "Throw the Leader Arm Away",
    date: "Dec 2026",
    summary:
      "An agent drove our SO-101 follower arm through a pick and place using two fixed cameras, without the leader arm.",
    status: "Published",
    ogImage:
      "/docs/images/throw-the-leader-arm-away/linkedin-og-1200x630-zk0.jpg",
  },
  {
    href: "/frontier-models-became-robot-teachers/",
    title: "Frontier Models Became Robot Teachers",
    date: "Dec 2026",
    summary:
      "How we used general-purpose AI models to audit task videos, compare shared-training setups, and break hard tasks into simpler steps.",
    status: "Field note",
    ogImage: "/assets/og/frontier-models-og.png",
  },
  {
    href: "/the-week-our-training-box-died-three-times/",
    title: "The Week Our Training Box Died Three Times",
    date: "2026",
    summary:
      "Three freezes in four days on the shared training machine, what caused them, and what we changed so it would not happen again.",
    status: "Field note",
    ogImage: "/assets/og/training-box-og.png",
  },
  {
    href: "/open-source-robotics-simulators-physics-engines-object-libraries/",
    title:
      "Open-Source Robotics Simulators, Physics Engines, and Object Libraries",
    date: "2026",
    summary:
      "We compared six open simulators for the SO-101 arm, caught a dangling-mug grip-force bug, and flipped five previous passes to fail.",
    status: "Sim research",
    ogImage: "/assets/og/simulators-og.png",
  },
];
