import { HomeSections } from "@/features/home/server";

// The page is only a route: what it shows, and in which order, comes from config/home.json.
export default function HomePage() {
  return <HomeSections />;
}
