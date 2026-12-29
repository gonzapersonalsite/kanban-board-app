// The addresses of the app, under the entry of each language. The host answers any other one with a 404, so each of
// these needs its rewrites in vercel.json: tooling/vercelConfig.test.ts asks for them, because no local server would
// miss them. #unknown-addresses-answer-a-real-404
export const APP_ROUTE_PATHS = ['board/:boardId', 'calendar', 'calendar/:boardId'] as const

export type AppRoutePath = (typeof APP_ROUTE_PATHS)[number]
