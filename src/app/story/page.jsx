import StoryHero from "@/components/story/StoryHero";
import Prologue from "@/components/story/Prologue";
import Journey from "@/components/story/Journey";
import Shelf from "@/components/story/Shelf";
import ReadTheBottle from "@/components/story/ReadTheBottle";
import Proof from "@/components/story/Proof";
import Finale from "@/components/story/Finale";
import Voices from "@/components/story/Voices";
import Finder from "@/components/home/Finder";
import Stockists from "@/components/story/Stockists";
import { createMetadata } from "@/lib/seo";

// Alternative homepage: the brand told as a scroll story, one bottle through six chapters.
export default function StoryPage() {
  return (
    <>
      <StoryHero />
      <Prologue />
      <Journey />
      <Shelf />
      <ReadTheBottle />
      <Proof />
      <Voices />
      <Finder />
      <Stockists />
      <Finale />
    </>
  );
}

export const metadata = createMetadata({
  title: "Every sip has a job",
  description:
    "The O’cean story in six chapters: real fruit taste, lighter on sugar, electrolytes, B vitamins, Zero Edition and O’cean Plus wellness water.",
  path: "/story",
  // Kept out of search while it is a candidate to replace the current homepage.
  noIndex: true,
});
