This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Firebase configuration

Configure these variables in `.env.local` for development and in your hosting provider's
environment settings for deployments:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `ADMIN_EMAIL` - the Firebase Auth email allowed to access the admin dashboard
- `FIREBASE_CLIENT_EMAIL` - service account email for Firebase Admin
- `FIREBASE_PRIVATE_KEY` - service account private key; preserve newline escapes as `\n`

Never commit Firebase service-account credentials. Changes to deployment environment
variables require a new deployment to take effect.

## Content publishing

The admin panel manages the `products`, `services`, `projects`, `posts`, and
`categories` Firestore collections. Saving a published item writes its content
and `published: true` to Firestore; uploaded images are stored in Cloudinary
and their HTTPS URLs are saved with the item. Unpublished items are saved with
`published: false`.

The public website is a separate application and uses the same Firestore
collections. It reads published services, projects, posts, and products;
service/project pages require a `coverImage`, and the site revalidates content
pages on a 60-second interval. The admin keeps the service/project Portable
Text descriptions, project `completedAt` dates and galleries, and product
fields compatible with that reader.

Site profile values are saved at `settings/site` in Firestore. They include
branding, homepage copy/image, phone, address, booking/shop links, social
links, and a default SEO description. The current public site does not read
this settings document yet, so those profile fields require frontend
integration before they change the live site's hard-coded sections. Admin
sign-in credentials are not part of the editable settings. The admin display
nickname and photo are stored separately under `adminProfiles/{uid}` and do
not change the Firebase login identity.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
