export interface BearMdData {
  id: string;
  title: string;
  file: string;
  icon: string;
  excerpt: string;
  link?: string;
}

export interface BearData {
  id: string;
  title: string;
  icon: string;
  md: BearMdData[];
}

const bear: BearData[] = [
  {
    id: "profile",
    title: "Profile",
    icon: "profile",
    md: [
      {
        id: "about-me",
        title: "About Me",
        file: "/markdown/about-me.md",
        icon: "about-me",
        excerpt: "Hey there! I'm Mahatir, building AI-powered product universes..."
      },
      {
        id: "github-stats",
        title: "Github Stats",
        file: "/markdown/github-stats.md",
        icon: "github",
        excerpt: "Here are some live GitHub statistics about my profile..."
      },
      {
        id: "about-site",
        title: "About This Site",
        file: "/markdown/about-site.md",
        icon: "browser",
        excerpt: "Details on how this macOS-styled interactive portfolio is built..."
      }
    ]
  },
  {
    id: "project",
    title: "Projects",
    icon: "project",
    md: [
      {
        id: "scheds",
        title: "Scheds",
        file: "/markdown/project-scheds.md",
        icon: "calendar",
        excerpt: "Automated schedules generator with advanced constraints...",
        link: "https://github.com/Mahatir-Ahmed-Tusher/Scheds"
      },
      {
        id: "portfolio-macos",
        title: "Portfolio macOS",
        file: "/markdown/project-portfolio.md",
        icon: "desktop",
        excerpt: "My interactive macOS Tahoe & iOS portfolio built with Astro...",
        link: "https://github.com/Mahatir-Ahmed-Tusher/portfolio"
      },
      {
        id: "foodies",
        title: "Foodies App",
        file: "/markdown/project-foodies.md",
        icon: "credit-card",
        excerpt: "Restaurant management and ordering platform with C# .NET...",
        link: "https://github.com/Mahatir-Ahmed-Tusher/Foodies"
      }
    ]
  }
];

export default bear;
