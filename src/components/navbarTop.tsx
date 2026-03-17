import React from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const NavbarTop: React.FC = () => {
  const { t } = useTranslation()
  return (
    <div className="bg-[#1D1742] hidden lg:block top-0 z-[9999]">
      <div className="container flex gap-5 text-gray-200 justify-between items-center h-[50px]">
        <div className="flex gap-6 text-gray-200">
          <div className="nav-text flex gap-2 items-center hover:text-[--primary] transition-colors">
            <Phone className="text-[--primary] w-4 h-4" />
            <a
              href="https://wa.me/8801754713136"
              target="_blank"
              rel="noopener noreferrer"
            >
              <h5 className="text-sm font-medium">0987654321</h5>
            </a>
          </div>
          <div className="nav-text flex gap-2 items-center hover:text-[--primary] transition-colors">
            <Mail className="text-[--primary] w-4 h-4" />
            <a
              href="https://mail.google.com/mail/?view=cm&fs=1&to=arcadexit.tech@gmail.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              <h5 className="text-sm font-medium">educonnect@gmail.com</h5>
            </a>
          </div>
          <div className="nav-text flex gap-2 items-center hover:text-[--primary] transition-colors">
            <MapPin className="text-[--primary] w-4 h-4" />
            <a
              href="https://maps.app.goo.gl/sgoqkj92xn6vWmsEA"
              target="_blank"
              rel="noopener noreferrer"
            >
              <h5 className="text-sm font-medium">Hanoi, Vietnam</h5>
            </a>
          </div>
        </div>

        {/* Slogan section */}
        <div className="flex items-center">
          <span className="text-sm font-semibold italic text-[#fff] tracking-wide">
            {t('topbarSlogan')}
          </span>
        </div>
      </div>
    </div>
  )
}

export default NavbarTop
