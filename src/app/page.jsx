import Hero from "@/components/home/Hero";
import Manifesto from "@/components/home/Manifesto";
import Lineup from "@/components/home/Lineup";
import Ranges from "@/components/home/Ranges";
import Film from "@/components/home/Film";
import FlavourJourney from "@/components/home/FlavourJourney";
import Inside from "@/components/home/Inside";
import Anatomy from "@/components/home/Anatomy";
import Order from "@/components/home/Order";
import Reviews from "@/components/home/Reviews";
import Finder from "@/components/home/Finder";
import Closing from "@/components/home/Closing";
import { createPageMetadata } from "@/lib/seo";

const HomePage = () => {
  return (
    <>
      <Hero />
      <Manifesto />
      <Lineup />
      <Ranges />
      <Film />
      <FlavourJourney />
      <Inside />
      <Anatomy />
      <Order />
      <Reviews />
      <Finder />
      <Closing />
    </>
  );
};

export default HomePage;

export async function generateMetadata() {
  return createPageMetadata("/");
}
