import TopNav from "@/components/TopNav";
import Hero from "@/components/Hero";
import ToolStrip from "@/components/ToolStrip";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Writing from "@/components/Writing";
import WorldStories from "@/components/world/WorldStories";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

// Band rhythm follows design.md: white hero, navy strip + platform (projects),
// warm spotlight (writing), navy data stories (world problems), white awards (skills),
// navy closing panel (contact), ink footer.
export default function Home() {
  return (
    <>
      <TopNav />
      <main>
        <Hero />
        <ToolStrip />
        <Projects />
        <Writing />
        <WorldStories />
        <Skills />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
