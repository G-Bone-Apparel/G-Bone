// D:\ecommerence ashia\project1\frontend\src\pages\About.jsx
import React from "react";
import { Link } from "react-router-dom";
import aboutHero from "../assets/images/about.jpg";

const About = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-[#141414] text-white py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-['Poppins'] mb-6">
              About GBone Apparel
            </h1>
            <p className="text-xl text-gray-300 font-['Inter'] leading-relaxed">
              Redefining everyday fashion with handcrafted styles inspired by
              Michigan pride, comfort, and individuality.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl text-[#1E1D1D] mb-6">
                Our Story
              </h2>
              <div className="space-y-4 text-[#8B8E99] font-['Inter'] leading-relaxed">
                <p>
                  Founded in 2025, GBone Apparel was born from a simple vision —
                  to create apparel that celebrates confidence, comfort, and
                  community. What started as a passion project in Michigan
                  quickly evolved into a brand that blends timeless design with
                  a modern edge.
                </p>
                <p>
                  Each piece from GBone Apparel reflects our commitment to
                  quality craftsmanship and meaningful style. Featuring the
                  iconic Michigan University logo, our collections represent
                  more than just clothing — they embody a sense of pride,
                  purpose, and connection.
                </p>
                <p>
                  We believe fashion should be more than what you wear — it
                  should express who you are. That’s why every GBone Apparel
                  creation is made to help you move freely, feel confident, and
                  stand out effortlessly.
                </p>
                <p>
                  Today, GBone Apparel continues to grow, serving customers who
                  value authenticity, durability, and comfort — all while
                  staying true to our Michigan roots.
                </p>
              </div>
            </div>
            <div className="bg-[#F6F6F6] rounded-2xl p-8 h-80 flex items-center justify-center">
              <img
                src={aboutHero}
                alt="Denim Collection"
                className="max-h-64 object-contain"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="font-['Inter'] font-medium text-[20px] text-[#3858D6] mb-2">
              What Drives Us
            </p>
            <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl text-[#1E1D1D]">
              Our Mission & Vision
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Mission */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center">
              <div className="bg-[#3858D6] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h3 className="font-['Poppins'] font-semibold text-2xl text-[#1E1D1D] mb-4">
                Our Mission
              </h3>
              <p className="text-[#8B8E99] font-['Inter'] leading-relaxed">
                To create high-quality, versatile jeans that complement every
                body type and lifestyle — blending comfort, durability, and
                sustainable fashion.
              </p>
            </div>

            {/* Vision */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200 text-center">
              <div className="bg-[#3858D6] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-8 h-8 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              </div>
              <h3 className="font-['Poppins'] font-semibold text-2xl text-[#1E1D1D] mb-4">
                Our Vision
              </h3>
              <p className="text-[#8B8E99] font-['Inter'] leading-relaxed">
                To become the world’s most trusted jeans brand, where quality
                meets individuality, and every customer finds their perfect fit.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="font-['Inter'] font-medium text-[20px] text-[#3858D6] mb-2">
              Our Principles
            </p>
            <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl text-[#1E1D1D] mb-12">
              Core Values
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              {
                icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
                title: "Quality First",
                description:
                  "We never compromise on fabric or craftsmanship. Each pair of jeans is carefully designed and tested for long-lasting wear.",
              },
              {
                icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
                title: "Customer Focus",
                description:
                  "Our customers inspire every design. We listen, adapt, and strive to deliver denim that exceeds expectations.",
              },
              {
                icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z",
                title: "Innovation",
                description:
                  "We embrace new trends, fabrics, and sustainable practices to stay ahead in the denim industry.",
              },
            ].map((value, index) => (
              <div key={index} className="text-center p-6">
                <div className="bg-[#F6F6F6] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <svg
                    className="w-10 h-10 text-[#3858D6]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d={value.icon}
                    />
                  </svg>
                </div>
                <h3 className="font-['Poppins'] font-semibold text-xl text-[#1E1D1D] mb-4">
                  {value.title}
                </h3>
                <p className="text-[#8B8E99] font-['Inter'] leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-[#3858D6] text-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl mb-6">
              Ready to Find Your Perfect Pair of Jeans?
            </h2>
            <p className="text-xl text-blue-100 mb-8 font-['Inter']">
              Discover our collection of premium gbone — from timeless classics
              to modern fits.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/"
                className="bg-white text-[#3858D6] px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors font-['Inter'] font-medium"
              >
                Shop Now
              </Link>
              <Link
                to="/contact"
                className="border-2 border-white text-white px-8 py-3 rounded-lg hover:bg-white hover:text-[#3858D6] transition-colors font-['Inter'] font-medium"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
