import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { HelpCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const FAQSection = () => {
  const { t } = useTranslation()

  const faqs = [
    {
      question: t('faqSection.faqs.enroll.question'),
      answer: t('faqSection.faqs.enroll.answer'),
    },
    {
      question: t('faqSection.faqs.refund.question'),
      answer: t('faqSection.faqs.refund.answer'),
    },
    {
      question: t('faqSection.faqs.becomeTutor.question'),
      answer: t('faqSection.faqs.becomeTutor.answer'),
    },
    {
      question: t('faqSection.faqs.courseType.question'),
      answer: t('faqSection.faqs.courseType.answer'),
    },
    {
      question: t('faqSection.faqs.certificate.question'),
      answer: t('faqSection.faqs.certificate.answer'),
    },
    {
      question: t('faqSection.faqs.contactTutor.question'),
      answer: t('faqSection.faqs.contactTutor.answer'),
    },
  ]
  return (
    <div className="bg-white py-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12 space-y-4">
          <div className="flex items-center justify-center gap-3">
            <HelpCircle className="w-10 h-10 text-orange-500" />
            <div className="text-orange-500 font-semibold uppercase tracking-wide text-lg">
              {t('faqSection.sectionLabel')}
            </div>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            {t('faqSection.title')}
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            {t('faqSection.description')}
          </p>
        </div>

        {/* FAQ Accordion - 2 Columns */}
        <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {/* Left Column */}
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.slice(0, 3).map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-none px-6 py-2"
              >
                <AccordionTrigger className="text-left text-lg font-semibold text-gray-900 hover:text-[#6750db] hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

          {/* Right Column */}
          <Accordion type="single" collapsible className="space-y-4">
            {faqs.slice(3).map((faq, index) => (
              <AccordionItem
                key={index + 3}
                value={`item-${index + 3}`}
                className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-none px-6 py-2"
              >
                <AccordionTrigger className="text-left text-lg font-semibold text-gray-900 hover:text-[#6750db] hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  )
}

export default FAQSection
