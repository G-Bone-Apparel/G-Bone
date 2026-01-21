// D:\ecommerence ashia\project1\frontend\src\pages\Home.jsx
import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

// Static data for immediate display - No Firestore calls on initial load
const STATIC_STYLES = [
  {
    title: "Slim Fit",
    description: "Modern and tailored for a sleek silhouette",
    image: "/SlimFit.jpeg",
  },
  {
    title: "Regular Fit",
    description: "Classic comfort with traditional styling",
    image: "/RegularFit.jpeg",
  },
  {
    title: "Relaxed Fit",
    description: "Maximum comfort for everyday wear",
    image: "/RelaxFit.jpeg",
  },
];

const STATIC_STATS = [
  { number: "50+", label: "Premium Styles" },
  { number: "1K+", label: "Happy Customers" },
  { number: "100%", label: "Quality Guarantee" },
  { number: "Fast", label: "Free Shipping" },
];

// Static featured products for immediate display
const STATIC_PRODUCTS = [
  //
];

const STATIC_BLOGS = [];

// Hero section images for continuous scrolling
const HERO_IMAGES = [
  "/img1.jpeg",
  "/img2.png",
  "/img7.jpg",
  "/img8.jpeg",
  "/img9.jpeg",
  "/img10.jpeg",
  "/img11.jpeg",
  "/img4.png",
  "/img12.jpeg",
  "/img13.jpeg",
  "/img14.jpeg",
  "/img3.png",
  "/img15.jpeg",
  "/img16.jpeg",
  "/img6.png",
  "/img17.jpeg",
  "/img18.jpeg",
  "/img5.png",
];

const Home = () => {
  const { currentUser, userRole } = useAuth();
  const [featuredProducts, setFeaturedProducts] = useState(STATIC_PRODUCTS);
  const [recentBlogs, setRecentBlogs] = useState(STATIC_BLOGS);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Image rotation effect - CHANGED FROM VERTICAL TO HORIZONTAL
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) =>
        prevIndex === HERO_IMAGES.length - 1 ? 0 : prevIndex + 1
      );
    }, 3000); // Change image every 6 seconds

    return () => clearInterval(interval);
  }, []);

  // Optional: Load real data in background after initial render
  useEffect(() => {
    const loadRealData = async () => {
      try {
        const { collection, getDocs, limit, query } = await import(
          "firebase/firestore"
        );
        const { db } = await import("../firebase");

        // Fetch featured products
        const productsQuery = query(collection(db, "products"), limit(6));
        const productsSnapshot = await getDocs(productsQuery);
        const productsData = productsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (productsData.length > 0) {
          setFeaturedProducts(productsData);
        }

        // Fetch recent blogs
        const blogsQuery = query(collection(db, "blogs"), limit(3));
        const blogsSnapshot = await getDocs(blogsQuery);
        const blogsData = blogsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        if (blogsData.length > 0) {
          setRecentBlogs(blogsData);
        }
      } catch (error) {
        console.error("Error fetching home data:", error);
        // Keep using static data if Firestore fails
      }
    };

    // Load real data after a short delay to prioritize initial render
    setTimeout(loadRealData, 3000);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(
        searchQuery
      )}`;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Enhanced Hero Section with Horizontal Slide Animation */}
      <section className="relative h-[500px] sm:h-screen overflow-hidden">
        {/* Background Images Container with Horizontal Slide Animation */}
        <div className="relative w-full h-full">
          {HERO_IMAGES.map((image, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-transform duration-1000 ease-in-out ${
                index === currentImageIndex
                  ? "translate-x-0"
                  : index < currentImageIndex
                  ? "-translate-x-full"
                  : "translate-x-full"
              }`}
            >
              <img
                src={image}
                alt={`Premium Denim ${index + 1}`}
                className="w-full h-full object-cover brightness-110 contrast-105"
              />
              <div className="absolute inset-0 bg-white/10"></div>
            </div>
          ))}
        </div>
      </section>

      {/* Rest of the sections remain exactly the same */}
      {/* Fixed Featured Products Section - Fills container with complete image */}
      <section className="py-16 sm:py-20 bg-gradient-to-b from-white to-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-[#8B4513]/10 text-[#8B4513] rounded-full px-4 sm:px-6 py-1 sm:py-2 mb-3 sm:mb-4">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#8B4513] rounded-full"></span>
              <span className="font-['Inter'] font-medium text-xs sm:text-sm">
                Featured Collection
              </span>
            </div>
            <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl md:text-5xl text-gray-900 mb-3 sm:mb-4">
              GBone Apparel – Michigan Heritage Collection
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 font-['Inter'] max-w-2xl mx-auto leading-relaxed px-2">
              Discover the spirit of Michigan in every piece. GBone Apparel
              brings you handcrafted styles that blend authentic craftsmanship
              with modern design. Each product proudly features the Michigan
              University logo—celebrating local pride, timeless style, and
              everyday comfort. Experience apparel that fits your lifestyle and
              honors your roots.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProducts.map((product, index) => (
              <div
                key={product.id}
                className="group bg-white rounded-2xl sm:rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up overflow-hidden"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="relative overflow-hidden bg-gray-100">
                  <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-10">
                    <span className="bg-gradient-to-r from-[#8B4513] to-[#654321] text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium">
                      Premium
                    </span>
                  </div>
                  {/* Fixed Image Container - Fills space with complete image */}
                  <div className="relative h-64 sm:h-80 overflow-hidden flex items-center justify-center bg-gray-100">
                    {/* CHANGED: Added brightness filter to product images */}
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className="max-w-full max-h-full object-scale-down group-hover:scale-110 transition-transform duration-500 ease-in-out brightness-105"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-all duration-300"></div>
                  </div>
                </div>
                <div className="p-4 sm:p-6">
                  <h3 className="font-['Poppins'] font-semibold text-lg sm:text-xl text-gray-900 mb-2 sm:mb-3 line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="text-gray-600 font-['Inter'] text-xs sm:text-sm mb-3 sm:mb-4 leading-relaxed line-clamp-2">
                    {product.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-['Poppins'] font-bold text-xl sm:text-2xl text-[#8B4513]">
                        ${product.price}
                      </span>
                    </div>
                    <Link
                      to={`/product/${product.id}`}
                      className="bg-gradient-to-r from-[#8B4513] to-[#654321] text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl hover:from-[#654321] hover:to-[#8B4513] transition-all duration-300 transform hover:scale-105 font-['Inter'] font-medium flex items-center gap-1 sm:gap-2 text-xs sm:text-sm"
                    >
                      View Details
                      <svg
                        className="w-3 h-3 sm:w-4 sm:h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M14 5l7 7m0 0l-7 7m7-7H3"
                        />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-8 sm:mt-12 animate-fade-in-up">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 sm:gap-3 bg-transparent border-2 border-[#8B4513] text-[#8B4513] px-6 sm:px-8 py-3 sm:py-4 rounded-xl hover:bg-[#8B4513] hover:text-white transition-all duration-300 font-['Inter'] font-semibold text-base sm:text-lg group"
            >
              Explore All Products
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 transform group-hover:translate-x-1 transition-transform duration-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Style Guide Section - Using static data for immediate display */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-[#1a1a1a] to-[#2d2d2d] text-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 sm:px-6 py-1 sm:py-2 mb-3 sm:mb-4">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#d4af37] rounded-full"></span>
              <span className="font-['Inter'] font-medium text-xs sm:text-sm">
                Style Guide
              </span>
            </div>
            <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl md:text-5xl mb-3 sm:mb-4">
              Find Your Perfect Fit
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {STATIC_STYLES.map((style, index) => (
              <div
                key={index}
                className="group animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl mb-3 sm:mb-4">
                  {/* CHANGED: Added brightness filter to style images */}
                  <img
                    src={style.image}
                    alt={style.title}
                    loading="lazy"
                    className="w-full h-64 sm:h-80 object-cover group-hover:scale-110 transition-transform duration-500 brightness-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4">
                    <h3 className="text-xl sm:text-2xl font-bold text-white">
                      {style.title}
                    </h3>
                  </div>
                </div>
                <p className="text-gray-300 text-center text-sm sm:text-base">
                  {style.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Blogs Section - Using static data immediately */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 sm:mb-16 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 bg-[#8B4513]/10 text-[#8B4513] rounded-full px-4 sm:px-6 py-1 sm:py-2 mb-3 sm:mb-4">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#8B4513] rounded-full"></span>
              <span className="font-['Inter'] font-medium text-xs sm:text-sm">
                Style Blog
              </span>
            </div>
            <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl md:text-5xl text-gray-900 mb-3 sm:mb-4">
              Style Journal
            </h2>
            <p className="text-lg sm:text-xl text-gray-600 font-['Inter'] max-w-2xl mx-auto leading-relaxed px-2">
              Stay ahead of the trends with GBone Apparel. Explore styling tips,
              behind-the-scenes stories, and the inspiration that fuels our
              Michigan-made collection. From everyday looks to standout
              statements — find your perfect fit with GBone.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {recentBlogs.map((blog, index) => (
              <article
                key={blog.id}
                className="group bg-white rounded-2xl sm:rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fade-in-up overflow-hidden border border-gray-100"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="relative overflow-hidden">
                  {/* CHANGED: Added brightness filter to blog images */}
                  <img
                    src={blog.image}
                    alt={blog.title}
                    loading="lazy"
                    className="w-full h-40 sm:h-48 object-cover group-hover:scale-110 transition-transform duration-500 brightness-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300"></div>
                </div>
                <div className="p-4 sm:p-6">
                  <h3 className="font-['Poppins'] font-semibold text-lg sm:text-xl text-gray-900 mb-2 sm:mb-3 leading-tight line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-gray-600 font-['Inter'] text-xs sm:text-sm mb-3 sm:mb-4 leading-relaxed line-clamp-3">
                    {blog.content}
                  </p>
                  <div className="flex justify-between items-center pt-3 sm:pt-4 border-t border-gray-100">
                    <span className="text-[#8B4513] font-['Inter'] text-xs sm:text-sm font-medium">
                      {new Date(blog.createdAt?.toDate()).toLocaleDateString()}
                    </span>
                    <Link
                      to={`/blog/${blog.id}`}
                      className="text-[#8B4513] hover:text-[#654321] font-['Inter'] font-medium flex items-center gap-1 sm:gap-2 transition-all duration-300 group-hover:gap-2 sm:group-hover:gap-3 text-xs sm:text-sm"
                    >
                      Read More
                      <svg
                        className="w-3 h-3 sm:w-4 sm:h-4"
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
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="text-center mt-8 sm:mt-12 animate-fade-in-up">
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 sm:gap-3 bg-transparent border-2 border-[#8B4513] text-[#8B4513] px-6 sm:px-8 py-3 sm:py-4 rounded-xl hover:bg-[#8B4513] hover:text-white transition-all duration-300 font-['Inter'] font-semibold text-base sm:text-lg group"
            >
              Read Style Blog
              <svg
                className="w-4 h-4 sm:w-5 sm:h-5 transform group-hover:translate-x-1 transition-transform duration-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* About Gboneapparel Section */}
      <section className="py-16 sm:py-20 bg-gradient-to-br from-gray-50 to-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div className="animate-fade-in-left">
              <div className="inline-flex items-center gap-2 bg-[#8B4513]/10 text-[#8B4513] rounded-full px-3 sm:px-4 py-1 sm:py-2 mb-3 sm:mb-4">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-[#8B4513] rounded-full"></span>
                <span className="font-['Inter'] font-medium text-xs sm:text-sm">
                  Gbone Apparel
                </span>
              </div>
              <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl md:text-5xl text-gray-900 mb-4 sm:mb-6 leading-tight">
                Crafting Gbone apparel
                <br />
                <span className="text-[#8B4513]">Experiences</span>
              </h2>
              <div className="space-y-3 sm:space-y-4 text-gray-600 font-['Inter'] leading-relaxed text-base sm:text-lg">
                <p>
                  At Gboneapparel, we believe that great jeans are the
                  foundation of every wardrobe. Our commitment to quality, fit,
                  and style ensures that every piece we create becomes your new
                  favorite.
                </p>
                <p>
                  From premium denim sourcing to expert craftsmanship, we pour
                  our passion into every stitch, creating apparel that stands
                  the test of time.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 sm:gap-4 mt-6 sm:mt-8">
                <Link
                  to="/about"
                  className="bg-[#8B4513] text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl hover:bg-[#654321] transition-all duration-300 transform hover:scale-105 font-['Inter'] font-semibold flex items-center gap-1 sm:gap-2 text-sm sm:text-base"
                >
                  Our Story
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5"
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
                </Link>
                <Link
                  to="/contact"
                  className="border-2 border-[#8B4513] text-[#8B4513] px-6 sm:px-8 py-3 sm:py-4 rounded-xl hover:bg-[#8B4513] hover:text-white transition-all duration-300 font-['Inter'] font-semibold text-sm sm:text-base"
                >
                  Contact Us
                </Link>
              </div>
            </div>
            <div className="animate-fade-in-right">
              <div className="relative">
                <div className="absolute -inset-4 sm:-inset-6 bg-gradient-to-r from-[#8B4513]/10 to-[#654321]/10 rounded-2xl sm:rounded-3xl blur-xl sm:blur-2xl"></div>
                {/* CHANGED: Added brightness filter to about section image */}
                <img
                  src="/img9.jpeg"
                  alt="Gbone Apparel Store"
                  loading="lazy"
                  className="relative rounded-xl sm:rounded-2xl shadow-2xl w-full brightness-105"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* User Welcome Section */}
      {currentUser && (
        <section className="py-16 sm:py-20 bg-gradient-to-r from-[#8B4513] to-[#654321] text-white">
          <div className="container mx-auto px-4 sm:px-6 text-center">
            <div className="max-w-2xl mx-auto animate-fade-in-up">
              <div className="bg-white/20 w-16 h-16 sm:w-24 sm:h-24 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 backdrop-blur-sm">
                <svg
                  className="w-8 h-8 sm:w-12 sm:h-12 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4 font-['Inter']">
                Welcome back, {currentUser.email}!
              </h2>

              <Link
                to={
                  userRole === "admin"
                    ? "/admin/dashboard"
                    : userRole === "employee"
                    ? "/employee/dashboard"
                    : "/user/dashboard"
                }
                className="inline-flex items-center gap-2 sm:gap-3 bg-white text-[#8B4513] px-6 sm:px-8 py-3 sm:py-4 rounded-xl hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 font-['Inter'] font-semibold text-sm sm:text-lg"
              >
                Go to Dashboard
                <svg
                  className="w-4 h-4 sm:w-5 sm:h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
