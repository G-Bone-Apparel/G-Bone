// D:\ecommerence ashia\project1\frontend\src\pages\Contact.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const Contact = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await addDoc(collection(db, "contacts"), {
        ...formData,
        createdAt: serverTimestamp(),
        status: 'new',
        read: false
      });
      
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error("Error submitting contact form:", error);
      alert('There was an error sending your message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-white">
        {/* Success Section */}
        <section className="py-20 bg-gradient-to-br from-[#3858D6] to-[#5a78e8] text-white">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <div className="bg-white bg-opacity-20 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold font-['Inter'] mb-6">
                Thank You!
              </h1>
              <p className="text-xl text-blue-100 mb-8 font-['Inter'] leading-relaxed">
                Your message has been sent successfully. We'll get back to you within 24 hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => navigate('/')}
                  className="bg-white text-[#3858D6] px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors font-['Inter'] font-medium"
                >
                  Back to Home
                </button>
                <button
                  onClick={() => setSubmitted(false)}
                  className="border-2 border-white text-white px-8 py-3 rounded-lg hover:bg-white hover:text-[#3858D6] transition-colors font-['Inter'] font-medium"
                >
                  Send Another Message
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-[#141414] text-white py-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-['Poppins'] mb-6">
              Contact Us
            </h1>
            <p className="text-xl text-gray-300 font-['Inter'] leading-relaxed">
              Get in touch with our team - we're here to help you with any questions
            </p>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-16">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="font-['Inter'] font-bold text-3xl sm:text-4xl text-[#1E1D1D] mb-6">
                  Get in Touch
                </h2>
                <p className="font-['Inter'] text-[16px] leading-[1.6] text-[#8B8E99] mb-8">
                  Have questions about our smart watches? We're here to help! 
                  Reach out to us and our team will get back to you as soon as possible.
                </p>
              </div>

              {/* Contact Methods */}
              <div className="space-y-6">
                
                {/* Email */}
                <div className="flex items-start space-x-4 p-4 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="bg-[#3858D6] p-3 rounded-full flex-shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-['Poppins'] font-semibold text-[18px] text-[#1E1D1D] mb-1">Email</h4>
                    <p className="font-['Inter'] text-[16px] text-[#8B8E99]">douglasrgibbs@gmail.com</p>
                    <p className="font-['Inter'] text-sm text-[#8B8E99]">We reply within 24 hours</p>
                  </div>
                </div>

                
                {/* Business Hours */}
                <div className="flex items-start space-x-4 p-4 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="bg-[#3858D6] p-3 rounded-full flex-shrink-0">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-['Poppins'] font-semibold text-[18px] text-[#1E1D1D] mb-1">Business Hours</h4>
                    <p className="font-['Inter'] text-[16px] text-[#8B8E99]">
                      24/7 Always Open<br />
                      
                    </p>
                  </div>
                </div>
              </div>

              
            </div>

            {/* Contact Form */}
            <div className="bg-[#F6F6F6] rounded-2xl p-8">
              <h3 className="font-['Poppins'] font-semibold text-2xl text-[#1E1D1D] mb-6">
                Send us a Message
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="font-['Inter'] font-medium text-[16px] text-[#1E1D1D] mb-2 block">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3858D6] focus:border-transparent font-['Inter'] text-[16px] transition-colors"
                    placeholder="Enter your full name"
                  />
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="font-['Inter'] font-medium text-[16px] text-[#1E1D1D] mb-2 block">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3858D6] focus:border-transparent font-['Inter'] text-[16px] transition-colors"
                    placeholder="Enter your email address"
                  />
                </div>

                {/* Subject Field */}
                <div>
                  <label htmlFor="subject" className="font-['Inter'] font-medium text-[16px] text-[#1E1D1D] mb-2 block">
                    Subject *
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3858D6] focus:border-transparent font-['Inter'] text-[16px] transition-colors"
                    placeholder="What is this regarding?"
                  />
                </div>

                {/* Message Field */}
                <div>
                  <label htmlFor="message" className="font-['Inter'] font-medium text-[16px] text-[#1E1D1D] mb-2 block">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    required
                    rows={6}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#3858D6] focus:border-transparent font-['Inter'] text-[16px] resize-none transition-colors"
                    placeholder="Tell us about your inquiry..."
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#3858D6] text-white py-3 px-6 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors font-['Inter'] font-medium text-[16px] flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;