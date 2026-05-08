/* eslint-disable @typescript-eslint/no-explicit-any */
import { useGetSlidesQuery } from "@/redux/features/sliderApi/sliderApi";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function HeroSection() {
  const { data: slides = [], isLoading } = useGetSlidesQuery({});
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance slides
  useEffect(() => {
    if (slides.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const goToSlide = (index: number) => setCurrentSlide(index);
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () =>
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#1b2e39] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
      </div>
    );
  }

  if (slides.length === 0) {
    return null;
  }

  return (
    <section id="home" className=" bg-[#1b2e39]">
      <div className="">
        <div className="relative h-[350px] md:h-[600px] lg:h-[800px] overflow-hidden">
          <div className="relative w-full h-full">
            {slides.map((slide: any, index: number) => (
              <div
                key={slide._id}
                className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                  index === currentSlide ? "opacity-100" : "opacity-0"
                }`}
              >
                {/* Background Image */}
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-7000 ease-out"
                  style={{
                    backgroundImage: `url(${slide.image})`,
                    transform:
                      index === currentSlide ? "scale(1.05)" : "scale(1)",
                  }}
                />
                <div className="absolute inset-0 bg-black/50" />

                {/* Content (desktop) */}
                <div className="relative z-10 h-full -bottom-[255px] -left-[50px] hidden md:flex items-center px-8 md:px-16">
                  <div className="max-w-xl backdrop-blur-sm bg-[#13242e]/80 rounded-3xl p-8 border border-gray-700/50 shadow-xl">
                    <h1 className="text-3xl md:text-4xl font-bold text-white mb-6 leading-tight">
                      {slide.title}
                    </h1>
                    <p className="text-[14px] text-gray-300 mb-8 leading-relaxed">
                      {slide.description}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Link to="/all-books">
                        <button className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full px-6 py-3 font-semibold transition-all duration-300 shadow-md">
                         Explore Books
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation arrows */}
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-2 hidden md:block transition"
          >
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-2 hidden md:block transition"
          >
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>

          {/* Dots */}
          <div className="absolute bottom-6 md:bottom-8 right-6 md:right-8 flex gap-2 z-20">
            {slides.map((_: any, index: number) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`h-2 w-2 md:h-3 md:w-3 rounded-full transition-all ${
                  index === currentSlide
                    ? "bg-yellow-400 scale-125"
                    : "bg-white/50 hover:bg-white/70"
                }`}
              />
            ))}
          </div>

          {/* Progress bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-20">
            <div
              className="h-full bg-yellow-400 transition-all duration-5000 ease-linear"
              style={{
                width: `${((currentSlide + 1) / slides.length) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Mobile content */}
        <div className=" md:hidden">
          <div className="backdrop-blur-sm bg-[#13242e]/90 py-6 px-4  border border-gray-700/50">
            <h1 className="text-2xl font-bold text-white mb-4 leading-tight">
              {slides[currentSlide]?.title}
            </h1>
            <p className="text-sm text-gray-300 mb-6 leading-relaxed">
              {slides[currentSlide]?.description}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/all-books">
                <button className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-full px-6 py-3 font-semibold transition-all duration-300">
                  Explore Books
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}