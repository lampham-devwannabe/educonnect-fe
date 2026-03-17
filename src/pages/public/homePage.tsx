import React from 'react'
import HeroTraining from '@/components/heroTraining'
import FeaturedCourses from '@/components/featuredCourses'
import FeaturedTutors from '@/components/featuredTutors'
import StudentTestimonials from '@/components/studentTestimonials'
import MyCourses from '@/components/myCourses'
import WhyChooseUs from '@/components/whyChooseUs'
import HowItWorks from '@/components/howItWorks'
import FAQSection from '@/components/faqSection'

const HomePage: React.FC = () => {
  return (
    <section className="">
      <HeroTraining />
      <MyCourses />
      <FeaturedCourses />
      <WhyChooseUs />
      <FeaturedTutors />
      <HowItWorks />
      <StudentTestimonials />
      <FAQSection />
    </section>
  )
}

export default HomePage
