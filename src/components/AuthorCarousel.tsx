import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import { useGetAuthorsQuery } from '@/redux/features/authorApi/authorApi';
import { Loader2 } from 'lucide-react';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { Link } from 'react-router-dom';

const AuthorCarousel: React.FC = () => {
  const { data: authors, isLoading, error } = useGetAuthorsQuery({});

  if (isLoading) {
    return (
      <div className="py-12 flex justify-center items-center bg-[#1b2e39]">
        <Loader2 className="w-8 h-8 text-yellow-500 animate-spin" />
      </div>
    );
  }

  if (error || !authors || authors.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-[#1b2e39]">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl md:text-4xl font-bold text-center text-white mb-8 flex justify-center items-center gap-1">
          Meet Our <p className='text-yellow-400'>Authors</p>
        </h2>
        <p className="text-center text-gray-300 mb-12 max-w-2xl mx-auto">
          Discover talented authors behind our collection of ebooks and stories.
        </p>

        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          spaceBetween={30}
          slidesPerView={1}
          pagination={{ clickable: true }}
          navigation={true}
          autoplay={{
            delay: 3000,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          breakpoints={{
            640: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1024: { slidesPerView: 4 },
          }}
          className="author-swiper"
        >
          {authors.map((author: any) => (
            <SwiperSlide key={author._id}>
              <Link to={`/about-the-author/${author._id}`} className="block">
                <div className="h-[200px] md:h-[250px] flex flex-col items-center text-center p-3 sm:p-4 bg-[#13242e] rounded-xl border border-gray-700 shadow-lg transition-all duration-300 hover:scale-105 hover:border-yellow-400/50">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full overflow-hidden border-4 border-yellow-500/50 mb-3 shadow-xl">
                    {author.image ? (
                      <img
                        src={author.image}
                        alt={author.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-700 flex items-center justify-center text-gray-400 text-xl font-bold">
                        {author.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-semibold text-white mb-1">
                    {author.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-400 line-clamp-2">
                    {author.bio || 'A talented author'}
                  </p>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Custom styles for Swiper to match the theme */}
      <style>{`
        .author-swiper .swiper-button-next,
        .author-swiper .swiper-button-prev {
          color: #fbbf24;
          background: rgba(0, 0, 0, 0.3);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          transition: all 0.3s ease;
        }
        .author-swiper .swiper-button-next:hover,
        .author-swiper .swiper-button-prev:hover {
          color: #f59e0b;
          background: rgba(0, 0, 0, 0.5);
        }
        .author-swiper .swiper-button-next:after,
        .author-swiper .swiper-button-prev:after {
          font-size: 18px;
          font-weight: bold;
        }
        .author-swiper .swiper-pagination-bullet {
          background: #9ca3af;
          opacity: 0.7;
        }
        .author-swiper .swiper-pagination-bullet-active {
          background: #fbbf24;
          transform: scale(1.2);
        }
        .author-swiper .swiper-pagination-bullet:hover {
          background: #f59e0b;
        }
      `}</style>
    </section>
  );
};

export default AuthorCarousel;