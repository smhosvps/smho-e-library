import { 
  Star, 
  Users, 
  BookOpen, 
  Video, 
  Target, 
  Eye, 
  Globe,
  Shield,
  Award,
  ChevronRight,
  Home,
  Church,
  HandHeart,
  BookMarked
} from 'lucide-react';
import Footer from "./components/Footer";
import Header from "./components/Header";
import { Link } from 'react-router-dom';

export default function AboutPage() {
  const coreValues = [
    {
      title: 'Biblical Truth',
      icon: <Church className="w-8 h-8 text-yellow-400" />,
      desc: 'Everything we do is grounded in Scripture and biblical principles',
      color: 'bg-blue-500/10 border-blue-500/20'
    },
    {
      title: 'Family Focus',
      icon: <Home className="w-8 h-8 text-yellow-400" />,
      desc: 'Strengthening families as the foundation of Christian society',
      color: 'bg-purple-500/10 border-purple-500/20'
    },
    {
      title: 'Excellence',
      icon: <Award className="w-8 h-8 text-yellow-400" />,
      desc: 'Delivering high-quality, thoroughly researched content',
      color: 'bg-green-500/10 border-green-500/20'
    },
    {
      title: 'Accessibility',
      icon: <Globe className="w-8 h-8 text-yellow-400" />,
      desc: 'Making faith-based resources available to all families',
      color: 'bg-indigo-500/10 border-indigo-500/20'
    }
  ];

  const achievements = [
    { number: '50K+', label: 'Families Impacted', icon: <Users className="w-6 h-6" /> },
    { number: '500+', label: 'Resources Created', icon: <BookOpen className="w-6 h-6" /> },
    { number: '4.9', label: 'Average Rating', icon: <Star className="w-6 h-6" /> },
    { number: '100%', label: 'Faith-Centered', icon: <Shield className="w-6 h-6" /> }
  ];

  const approachMethods = [
    {
      title: 'Through Books & Ebooks',
      icon: <BookMarked className="w-10 h-10 text-yellow-400" />,
      description: 'Our comprehensive collection of books and ebooks provides in-depth exploration of Christian family values, parenting strategies, marriage enrichment, and spiritual growth.',
      features: [
        'Practical parenting guides grounded in Scripture',
        'Marriage and relationship strengthening resources',
        'Teen discipleship and character development materials',
        'Children\'s Bible stories with moral lessons'
      ]
    },
    {
      title: 'Through Video Content',
      icon: <Video className="w-10 h-10 text-yellow-400" />,
      description: 'Our engaging video library features expert teachings, personal testimonies, and practical demonstrations on various family topics.',
      features: [
        'Expert teachings from pastors and counselors',
        'Real family stories and success testimonies',
        'Interactive family discussion guides',
        'Bible study sessions for all ages'
      ]
    },
    {
      title: 'Through Community',
      icon: <Users className="w-10 h-10 text-yellow-400" />,
      description: 'We foster a supportive community where families can connect, share experiences, and grow together in faith.',
      features: [
        'Family group discussions and study guides',
        'Expert Q&A and counseling resources',
        'Monthly webinars and live events',
        'Prayer and support networks'
      ]
    }
  ];

  return (
    <main className="min-h-screen bg-[#1b2e39] text-white">
      <Header />

      {/* Hero Section */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-[#13242e]">
          <div className="absolute inset-0 bg-[url('/images/pattern.svg')] opacity-5"></div>
        </div>
        
        {/* Animated Elements */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-yellow-400/30 rounded-full"
              style={{
                left: `${(i * 7) % 100}%`,
                top: `${(i * 5) % 100}%`,
                animation: `float ${15 + i % 10}s infinite ease-in-out`,
                animationDelay: `${i * 0.5}s`,
              }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-6">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight">
              Building <span className="text-yellow-400">Faith-Based</span> Families
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Empowering Christian families with biblical wisdom, practical resources, and community support to raise godly generations that honor Christ.
            </p>
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="py-12 bg-[#13242e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {achievements.map((achievement, idx) => (
              <div 
                key={idx}
                className="bg-[#172934] backdrop-blur-sm rounded-2xl p-6 border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-500 group"
              >
                <div className="flex items-center justify-center gap-3 mb-3">
                  <div className="p-2 bg-yellow-500/10 rounded-full group-hover:scale-110 transition-transform duration-300">
                    {achievement.icon}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-yellow-400 mb-1">{achievement.number}</div>
                  <div className="text-sm text-gray-300">{achievement.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center mb-20">
            <div className="space-y-8">
              <div>
                <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                  Who We <span className="text-yellow-400">Are</span>
                </h2>
                <div className="space-y-6">
                  <p className="text-lg text-gray-300 leading-relaxed">
                    Salvation Ministries Digital Library is a faith-based organization dedicated to providing <span className="text-yellow-400 font-semibold">high-quality, biblically-sound resources</span> for Christian families navigating modern life. We believe that strong families are built on the foundation of God's Word and Christ-centered values.
                  </p>
                  <p className="text-lg text-gray-300 leading-relaxed">
                    Our platform brings together experienced Christian educators, pastors, and family counselors to create meaningful content that addresses <span className="text-yellow-400 font-semibold">real challenges families face</span> in today's world. From parenting strategies to marriage guidance, our resources are designed with both biblical wisdom and practical application in mind.
                  </p>
                  <p className="text-lg text-gray-300 leading-relaxed">
                    We are committed to providing <span className="text-yellow-400 font-semibold">affordable, accessible content</span> that empowers families to live according to God's principles and raise children who will make a positive impact in their communities and the world.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="relative">
              {/* David Ibiyeomie's picture */}
              <div className="bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-3xl p-8 border border-yellow-400/20 h-full flex flex-col items-center justify-center space-y-6 transform hover:scale-[1.02] transition-transform duration-500">
                <div className="relative">
                  <img 
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8QU1L-lKtO6WI8UqM0VZcioIZKF3ViQuUTA&s" 
                    alt="Pastor David Ibiyeomie"
                    className="w-40 h-40 rounded-full object-cover border-4 border-yellow-400/50 shadow-xl"
                  />
                  <div className="absolute -inset-4 bg-yellow-400/10 rounded-full blur-xl"></div>
                </div>
                <h3 className="text-2xl font-bold text-white">Pastor David Ibiyeomie</h3>
                <p className="text-gray-300 text-center max-w-md">Founder of Salvation Ministries & Senior Pastor</p>
                <div className="flex items-center gap-4 pt-4">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <div className="w-2 h-2 bg-yellow-400/50 rounded-full"></div>
                  <div className="w-2 h-2 bg-yellow-400/30 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Mission and Vision */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-20">
            <div className="bg-[#13242e] backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-500 group">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-3">
                  <div className="p-3 bg-yellow-500/10 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Target className="w-8 h-8 text-yellow-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Our Mission</h3>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  To equip Christian families with biblically-based resources, education, and community support that strengthen their faith, improve relationships, and enable them to raise godly children who will positively impact society. We are committed to making faith-based family development <span className="text-yellow-400 font-semibold">accessible, affordable, and practical</span> for families at all stages of life.
                </p>
              </div>
            </div>

            <div className="bg-[#13242e] backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-500 group">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-3">
                  <div className="p-3 bg-yellow-500/10 rounded-xl group-hover:scale-110 transition-transform duration-300">
                    <Eye className="w-8 h-8 text-yellow-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white">Our Vision</h3>
                </div>
                <p className="text-gray-300 leading-relaxed">
                  To create a world where every Christian family has access to transformative, Christ-centered resources that strengthen their bonds, deepen their faith, and empower them to live according to biblical principles. We envision a <span className="text-yellow-400 font-semibold">global community of families</span> thriving in their relationships and spiritual growth through the guidance of God's Word.
                </p>
              </div>
            </div>
          </div>

          {/* How We Achieve It */}
          <div className="space-y-12 mb-20">
            <div className="text-center">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                How We <span className="text-yellow-400">Achieve</span> Our Mission
              </h2>
              <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                Through multiple channels designed to meet families where they are in their faith journey
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {approachMethods.map((method, idx) => (
                <div 
                  key={idx}
                  className="bg-[#13242e] backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 hover:border-yellow-400/50 transition-all duration-500 group hover:scale-[1.02]"
                >
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-3">
                      <div className="p-3 bg-yellow-500/10 rounded-xl group-hover:scale-110 transition-transform duration-300">
                        {method.icon}
                      </div>
                      <h3 className="text-xl font-bold text-white group-hover:text-yellow-400 transition-colors duration-300">
                        {method.title}
                      </h3>
                    </div>
                    
                    <p className="text-gray-300 leading-relaxed">
                      {method.description}
                    </p>
                    
                    <ul className="space-y-3 pt-4 border-t border-gray-700/50">
                      {method.features.map((feature, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-3">
                          <ChevronRight className="w-4 h-4 text-yellow-400 mt-1 flex-shrink-0" />
                          <span className="text-sm text-gray-300">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Core Values */}
          <div className="space-y-12 mb-20">
            <div className="text-center">
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
                Our <span className="text-yellow-400">Core Values</span>
              </h2>
              <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                These foundational principles guide everything we do at Salvation Ministries Digital Library
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {coreValues.map((value, idx) => (
                <div 
                  key={idx}
                  className={`bg-gradient-to-b from-gray-800/50 to-gray-900/50 backdrop-blur-sm rounded-2xl p-8 border ${value.color} hover:border-yellow-400/50 transition-all duration-500 group hover:scale-[1.05]`}
                >
                  <div className="text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 group-hover:scale-110 transition-transform duration-300">
                      {value.icon}
                    </div>
                    <h4 className="text-xl font-bold text-white">{value.title}</h4>
                    <p className="text-gray-300 text-sm">{value.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <div className="relative bg-[#13242e] backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-yellow-400/30 overflow-hidden">
            {/* Background pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/0 via-yellow-400/10 to-yellow-400/0"></div>
            </div>
            
            <div className="relative text-center space-y-8">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 mb-4 shadow-lg shadow-yellow-500/25">
                <HandHeart className="w-10 h-10 text-gray-900" />
              </div>
              
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                  Join Thousands of Families
                </h2>
                <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                  Start your journey toward stronger family relationships, deeper faith, and godly character with Salvation Ministries Digital Library's trusted resources.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Link to="/all-books"
                  className="px-8 py-3 bg-gradient-to-r rounded-full from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-yellow-500/30 flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-5 h-5" />
                  Explore Our Ebooks
                </Link>
              </div>
              
              <p className="text-gray-400 text-sm">
                Trusted by 50,000+ Christian families worldwide
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* CSS Animations */}
      <style >{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
      `}</style>
    </main>
  );
}