import React from 'react'
import InfoTitle from './infoTitle'
import { CheckCircle2 } from 'lucide-react'
import lineImg from '/assets/custom-image/line-bg.png'
import chooseImg from '/assets/custom-image/choose-img.png'
import { useTranslation } from 'react-i18next'

const ChooseUs: React.FC = () => {
  const { t } = useTranslation()

  const features = [
    {
      title: t('public.chooseUs.features.worldClass.title'),
      text: t('public.chooseUs.features.worldClass.text'),
    },
    {
      title: t('public.chooseUs.features.easyLearning.title'),
      text: t('public.chooseUs.features.easyLearning.text'),
    },
    {
      title: t('public.chooseUs.features.flexible.title'),
      text: t('public.chooseUs.features.flexible.text'),
    },
    {
      title: t('public.chooseUs.features.affordablePrice.title'),
      text: t('public.chooseUs.features.affordablePrice.text'),
    },
  ]

  return (
    <div className="container flex flex-col lg:flex-row items-center mt-2 lg:mt-20 mb-10">
      <div className="relative lg:pr-24 lg:mt-0 mt-5">
        <h5 className="text-xs lg:text-sm bg-purple-100 px-5 py-1 inline-block text-[--primary] uppercase rounded-full mb-2">
          {t('public.chooseUs.badge')}
        </h5>

        <InfoTitle
          heading={t('public.chooseUs.heading')}
          description={t('public.chooseUs.description')}
        />

        <div className="flex flex-wrap gap-4 lg:mt-7">
          {features?.map((item, idx) => (
            <div
              key={idx}
              className="bg-gray-50 p-3 rounded-md w-full sm:w-[48%]"
            >
              <h5 className="text-md text-gray-600 font-bold flex items-center mb-3">
                <CheckCircle2 className="w-4 h-4 mr-1 text-[--primary]" />
                {item.title}
              </h5>
              <p className="text-sm text-gray-500">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="absolute top-1 lg:top-3 right-5 lg:right-20">
          <img className="w-20 h-5" alt="" src={lineImg} />
        </div>
      </div>

      <img className="w-fit" alt="" src={chooseImg} />
    </div>
  )
}

export default ChooseUs
