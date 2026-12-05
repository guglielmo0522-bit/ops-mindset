# OPS Mindset

Mental performance training app by Optimal Performance Solutions, for iPhone, iPad, Android phones and tablets.

- Product plan: [docs/OPS-Mindset-Development-Plan.pdf](docs/OPS-Mindset-Development-Plan.pdf)
- Technical plan: [docs/PLAN.md](docs/PLAN.md)

## Run locally
1. `npm install`
2. Build and install a development build once (see `eas.json`): `npx eas-cli@latest build --profile development --platform ios` (or `android`), or locally with `npm run ios` / `npm run android`.
3. `npm start` and open the project in the development build.

## Checks
`npm run typecheck` · `npm run lint` · `npm run doctor`
