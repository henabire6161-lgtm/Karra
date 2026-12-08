import { HomeView } from "@/components/home-view";
import { getSiteContent } from "@/lib/storage";

// The page is cached and refreshed instantly whenever content is saved in /admin.
export const revalidate = 3600;

export default async function HomePage() {
  const content = await getSiteContent();
  return <HomeView content={content} />;
}
