import AuthorCarousel from "./components/AuthorCarousel";
import EbookMarketplace from "./components/EbookMarketplace";
import Footer from "./components/Footer";
import Header from "./components/Header";
import HeroSection from "./components/slider/HeroSection";


export default function Home() {
  return (
    <main className="min-h-screen bg-[#1b2e39]">
      <Header />
      <HeroSection />
      <EbookMarketplace />
      <AuthorCarousel/>
      <Footer />
    </main>
  );
}
