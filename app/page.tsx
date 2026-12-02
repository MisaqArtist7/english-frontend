import { getCourses } from "@/features/courses";
import { HomeHero } from "@/features/home";
import { getInstructors } from "@/features/instructors";

export default async function HomePage() {
  const [{ data: courses }, { data: instructors }] = await Promise.all([
    getCourses(),
    getInstructors(),
  ]);

  return <HomeHero courses={courses} instructors={instructors} />;
}
