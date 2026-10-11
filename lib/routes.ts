export const routes = {
  home: "/",
  quiz: "/quiz",
  quizComplete: "/quiz/complete",
  quizGenerating: "/quiz/generating",
  quizResult: "/quiz/result",
  licenseDenied: "/license/denied",
  admin: "/admin",
  token: (token: string) => `/t/${token}`,
} as const;
