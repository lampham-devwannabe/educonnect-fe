import React from 'react'
import { motion } from 'framer-motion'

// Import ảnh bình thường trong React
import heroImg1 from '/assets/hero-image/hero-img.png'
import instructorImg1 from '/assets/instructor-image/instructor1.png'
import instructorImg2 from '/assets/instructor-image/Eftyoffice.jpg'
import instructorImg3 from '/assets/instructor-image/instructor3.png'
import instructorImg4 from '/assets/instructor-image/instructor4.png'
import bgImg1 from '/assets/bg-image/bg-img1.png'
import { useTranslation } from 'react-i18next'

const HeroSection: React.FC = () => {
  const { t } = useTranslation()
  const fadeInUp = {
    initial: { opacity: 0, y: 60 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 },
  }

  const stagger = {
    animate: { transition: { staggerChildren: 0.1 } },
  }

  return (
    <div className="hero-img-bg bg-purple-50 relative overflow-hidden w-full mt-[0px] z-0">
      <div className="container mx-auto sm:px-8 lg:px-8">
        <motion.div
          className="flex flex-col lg:flex-row items-center justify-between"
          initial="initial"
          animate="animate"
          variants={stagger}
        >
          {/* Left Content */}
          <motion.div
            className="w-full order-2 lg:order-1 lg:w-1/2 lg:pr-36 relative"
            variants={fadeInUp}
          >
            <h5 className="uppercase text-xs lg:text-sm text-[--primary]">
              {t('welcomeMessage')}
            </h5>
            <h1 className="text-2xl sm:text-2xl lg:text-4xl xl:text-5xl font-bold text-gray-900">
              {t('heroMessage1')}
            </h1>
            <p className="text-base sm:text-lg text-gray-600 mb-6 lg:mt-5 mt-5">
              {t('heroMessage2')}
            </p>

            <div className="p-5 pr-10  absolute rounded-md bottom-0 lg:-top-10 lg:-right-60 -z-10">
              <img className="w-72" src={bgImg1} alt="bg" />
            </div>

            {/* Instructor block */}
            <div className="p-3 lg:p-5 pr-4 lg:pr-10 bg-white lg:absolute rounded-md -bottom-12 lg:-right-24">
              <h5 className="text-xl mb-2">
                <span className="text-[--primary]">200+</span> {t('instructor')}
              </h5>
              <div className="flex -space-x-3">
                {[
                  instructorImg1,
                  instructorImg2,
                  instructorImg3,
                  instructorImg4,
                ]?.map((img, i) => (
                  <img
                    key={i}
                    className="w-8 h-8 rounded-full"
                    src={img}
                    alt="instructor"
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right Image */}
          <motion.div
            className="w-full order-1 lg:order-2 lg:w-1/2 mb-8 lg:mb-0"
            variants={fadeInUp}
          >
            <img
              className="w-full cursor-pointer  mx-auto duration-150"
              src={heroImg1}
              alt="Hero"
            />
          </motion.div>
        </motion.div>
        <motion.div
          className="mt-16"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        ></motion.div>
      </div>
    </div>
  )
}

export default HeroSection
