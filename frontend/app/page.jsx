import { redirect } from 'next/navigation';

// The first page of the website is always the onboarding page.
// People reach the dashboard through the login page.
export default function HomePage() {
  redirect('/onboarding');
}