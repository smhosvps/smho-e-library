/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react"
import { useState } from 'react';
import Header from "./components/Header";
import Footer from "./components/Footer";
import { 
  MessageCircle, 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  ChevronDown, 
  ChevronUp,
  HelpCircle,
  Shield,
  CheckCircle,
  MessageSquare,
  Facebook,
  Youtube,
  Instagram,
  X,
  Send
} from 'lucide-react';
import { useSendMessageMutation } from "./redux/features/contactUsApi/contactUsApi";
import {
  useGetFAQsQuery,
  useGetFAQCategoriesQuery,
} from "./redux/features/faqApi/faqApi";

interface FormData {
  name: string;
  email: string;
  subject: string;
  message: string;
}

interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  isActive: boolean;
}

export default function ContactUs() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  
  const [sendMessage, { isLoading: isSending }] = useSendMessageMutation();
  
  // Fetch FAQs from API (public endpoint only)
  const { data: faqData, isLoading: isLoadingFAQs } = useGetFAQsQuery(
    { category: activeCategory === 'All' ? undefined : activeCategory }
  );
  
  const { data: categoriesData } = useGetFAQCategoriesQuery<any>();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    try {
      await sendMessage(formData).unwrap();
      console.log('Message sent successfully!');
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  // Extract categories from API response
  const categories = categoriesData?.data || [];
  const faqCategories = ['All', ...categories];
  
  // Extract FAQs from API response
  const filteredFAQs: FAQ[] = faqData?.data || [];

  const openWhatsApp = () => {
    const phoneNumber = "+12345678900";
    const message = "Hello! I have a question about GreatVictor resources.";
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  // SVG background data
  const svgBackground = `data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23fbbf24' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E`;

  return (
    <main className="min-h-screen bg-[#1b2e39] text-white">
      <Header />

      {/* Hero Section */}
      <section className="relative py-20 md:py-28 bg-[#13242e] overflow-hidden">
        <div 
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage: `url("${svgBackground}")`,
            backgroundSize: 'cover'
          }}
        />
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
              Get In <span className="text-yellow-400">Touch</span>
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
              Have questions about our faith-based resources? We&apos;re here to help your family grow spiritually. Reach out anytime!
            </p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 md:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Contact Info */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-6">How Can We Help?</h2>
                <p className="text-gray-300 leading-relaxed">
                  Whether you need technical support, have questions about our resources, or want to explore partnership opportunities, our dedicated team is ready to assist you.
                </p>
              </div>

              {/* Contact Methods */}
              <div className="space-y-6">
                {[
                  {
                    icon: <Mail className="w-6 h-6 text-yellow-400" />,
                    title: 'Email Support',
                    value: 'support@greatvictor.com',
                    desc: 'Typically respond within 24 hours',
                    action: 'mailto:support@greatvictor.com'
                  },
                  {
                    icon: <Phone className="w-6 h-6 text-yellow-400" />,
                    title: 'Phone Support',
                    value: '+1 (555) 123-4567',
                    desc: 'Mon-Fri, 9AM - 6PM EST',
                    action: 'tel:+15551234567'
                  },
                  {
                    icon: <MapPin className="w-6 h-6 text-yellow-400" />,
                    title: 'Our Office',
                    value: '123 Faith Avenue',
                    desc: 'Community Center, CA 90210',
                    action: 'https://maps.google.com'
                  },
                  {
                    icon: <MessageCircle className="w-6 h-6 text-yellow-400" />,
                    title: 'WhatsApp Chat',
                    value: 'Click to Chat',
                    desc: 'Available 24/7',
                    action: 'whatsapp'
                  },
                  {
                    icon: <Clock className="w-6 h-6 text-yellow-400" />,
                    title: 'Response Time',
                    value: 'Under 24 Hours',
                    desc: 'Average email response time',
                    action: null
                  },
                ].map((item, idx) => (
                  <a
                    key={idx}
                    href={item.action === 'whatsapp' ? '#' : item.action || '#'}
                    onClick={item.action === 'whatsapp' ? openWhatsApp : undefined}
                    className="block bg-[#13242e] backdrop-blur-sm rounded-xl p-5 border border-gray-700/50 hover:border-yellow-400/50 hover:shadow-lg hover:shadow-yellow-500/10 transition-all duration-300 group"
                  >
                    <div className="flex gap-4 items-start">
                      <div className="p-3 rounded-[6px] bg-yellow-400/10 group-hover:bg-yellow-400/20 transition-colors">
                        {item.icon}
                      </div>
                      <div>
                        <h3 className="font-bold text-white text-lg mb-1">{item.title}</h3>
                        <p className="text-yellow-400 font-semibold text-base">{item.value}</p>
                        <p className="text-gray-400 text-sm mt-1">{item.desc}</p>
                        {item.action === 'whatsapp' && (
                          <span className="inline-flex items-center gap-1 text-green-400 text-sm mt-2 font-medium">
                            <MessageSquare className="w-4 h-4" />
                            Click to start chat
                          </span>
                        )}
                      </div>
                    </div>
                  </a>
                ))}
              </div>

              {/* Social Links */}
              <div className="pt-8 border-t border-gray-700/50">
                <h3 className="font-bold text-white text-lg mb-4">Connect With Us</h3>
                <div className="flex gap-3">
                  {[
                    { icon: <Facebook className="w-5 h-5" />, label: 'Facebook', color: 'hover:bg-blue-600/20 hover:text-blue-400' },
                    { icon: <Youtube className="w-5 h-5" />, label: 'YouTube', color: 'hover:bg-red-600/20 hover:text-red-400' },
                    { icon: <Instagram className="w-5 h-5" />, label: 'Instagram', color: 'hover:bg-pink-600/20 hover:text-pink-400' },
                    { icon: <X className="w-5 h-5" />, label: 'X/Twitter', color: 'hover:bg-gray-800/20 hover:text-gray-300' },
                  ].map((social) => (
                    <a
                      key={social.label}
                      href="#"
                      className={`w-12 h-12 bg-[#13242e] border border-gray-700/50 rounded-full flex items-center justify-center text-gray-400 ${social.color} transition-all duration-300 hover:border-gray-600/50 hover:scale-110`}
                      title={social.label}
                      aria-label={social.label}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="bg-[#13242e] backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 shadow-2xl">
                {submitted && (
                  <div className="mb-6 p-4 bg-gradient-to-r from-green-500/20 to-green-600/20 border border-green-500/30 rounded-xl">
                    <p className="text-green-400 font-semibold flex items-center gap-2">
                      <CheckCircle className="w-5 h-5" />
                      Thank you for your message! We&apos;ll respond within 24 hours.
                    </p>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-8">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Send Us a Message</h2>
                    <p className="text-gray-400">Fill out the form below and we&apos;ll get back to you promptly.</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Name and Email Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="name" className="block text-sm font-semibold text-gray-300">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-[10px] text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50 focus:ring-2 focus:ring-yellow-400/20 transition-colors"
                        placeholder="John Doe"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="block text-sm font-semibold text-gray-300">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-[10px] text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50 focus:ring-2 focus:ring-yellow-400/20 transition-colors"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="space-y-2">
                    <label htmlFor="subject" className="block text-sm font-semibold text-gray-300">
                      Subject *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-[10px] text-white focus:outline-none focus:border-yellow-400/50 focus:ring-2 focus:ring-yellow-400/20 transition-colors"
                    >
                      <option value="">What can we help you with?</option>
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Technical Support">Technical Support</option>
                      <option value="Ebook Questions">Ebook Questions</option>
                      <option value="Video Content">Video Content</option>
                      <option value="Partnership">Partnership Opportunity</option>
                      <option value="Feedback">Feedback & Suggestions</option>
                      <option value="Billing">Billing & Account</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* Message */}
                  <div className="space-y-2">
                    <label htmlFor="message" className="block text-sm font-semibold text-gray-300">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                      rows={6}
                      className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700/50 rounded-[10px] text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50 focus:ring-2 focus:ring-yellow-400/20 transition-colors"
                      placeholder="Please provide details about how we can assist you..."
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSending}
                      className="w-full px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-gray-900 font-semibold rounded-full transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-yellow-500/30 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-5 h-5" />
                      {isSending ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-gray-400 justify-center">
                    <Shield className="w-4 h-4" />
                    <span>Your information is secure and will never be shared</span>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="mt-20 md:mt-28 space-y-8">
            <div className="text-center">
              <span className="inline-flex items-center px-4 py-2 rounded-full bg-yellow-500/10 text-yellow-400 text-sm font-semibold mb-4">
                <HelpCircle className="w-4 h-4 mr-2" />
                Quick Answers
              </span>
              <h2 className="text-4xl font-bold text-white mb-4">Frequently Asked Questions</h2>
              <p className="text-gray-300 text-lg max-w-2xl mx-auto">
                Find quick answers to common questions about our resources, account management, and support.
              </p>
            </div>

            {/* FAQ Categories */}
            <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-8">
              {faqCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    activeCategory === category
                      ? 'bg-yellow-500 text-gray-900 shadow-lg shadow-yellow-500/25'
                      : 'bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/10'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* FAQ Accordion */}
            {isLoadingFAQs ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
                <p className="text-gray-400 mt-4">Loading FAQs...</p>
              </div>
            ) : filteredFAQs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-400">No FAQs found in this category.</p>
              </div>
            ) : (
              <div className="max-w-4xl mx-auto space-y-4">
                {filteredFAQs.map((faq) => (
                  <div
                    key={faq._id}
                    className="bg-[#13242e] backdrop-blur-sm rounded-xl border border-gray-700/50 overflow-hidden transition-all duration-300 hover:border-yellow-400/30"
                  >
                    <button
                      onClick={() => toggleFAQ(faq._id)}
                      className="w-full p-6 text-left flex items-center justify-between hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-2 rounded-full bg-yellow-400/10 mt-1">
                          <HelpCircle className="w-5 h-5 text-yellow-400" />
                        </div>
                        <div>
                          <h3 className="font-bold text-white text-lg mb-1">{faq.question}</h3>
                          <span className="inline-flex px-3 py-1 bg-gray-700/50 text-gray-300 text-xs rounded-full">
                            {faq.category}
                          </span>
                        </div>
                      </div>
                      <div className="flex-shrink-0 ml-4">
                        {expandedFAQ === faq._id ? (
                          <ChevronUp className="w-5 h-5 text-yellow-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </button>
                    <div
                      className={`px-6 transition-all duration-300 ${
                        expandedFAQ === faq._id ? 'max-h-96 pb-6' : 'max-h-0 overflow-hidden'
                      }`}
                    >
                      <div className="pl-14">
                        <div className="bg-[#172934] rounded-[10px] p-4 border-l-4 border-yellow-400/50">
                          <p className="text-gray-300 leading-relaxed whitespace-pre-line">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Still Have Questions */}
            <div className="text-center mt-12">
              <div className="bg-[#13242e] backdrop-blur-sm rounded-2xl p-8 border border-gray-700/50 max-w-2xl mx-auto">
                <MessageCircle className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-white mb-3">Still Have Questions?</h3>
                <p className="text-gray-300 mb-6">
                  Can&apos;t find what you&apos;re looking for? Our support team is here to help!
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={openWhatsApp}
                    className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white font-semibold rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-green-500/30 flex items-center justify-center gap-2"
                  >
                    <MessageSquare className="w-5 h-5" />
                    Chat on WhatsApp
                  </button>
                  <a
                    href="mailto:support@greatvictor.com"
                    className="px-8 py-3 border-2 border-yellow-500 hover:border-yellow-400 text-yellow-400 hover:text-yellow-300 font-semibold rounded-full transition-all duration-300 hover:bg-yellow-500/10 flex items-center justify-center gap-2"
                  >
                    <Mail className="w-5 h-5" />
                    Email Support
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}