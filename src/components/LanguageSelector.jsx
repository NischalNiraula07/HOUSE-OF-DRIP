import React from 'react'
import { useTranslation } from 'react-i18next'

const LanguageSelector = () => {
  const { i18n } = useTranslation()

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' }
  ]

  const handleLanguageChange = (languageCode) => {
    i18n.changeLanguage(languageCode)
  }

  return (
    <div className="language-selector">
      <div className="language-dropdown">
        {languages.map((lang) => (
          <button
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className={`language-option ${i18n.language === lang.code ? 'active' : ''}`}
            title={lang.name}
          >
            <span className="flag">{lang.flag}</span>
            <span className="lang-name">{lang.name}</span>
          </button>
        ))}
      </div>

      <style jsx>{`
        .language-selector {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .language-dropdown {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .language-option {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          border: 2px solid transparent;
          background-color: transparent;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .language-option:hover {
          background-color: rgba(59, 130, 246, 0.1);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .language-option.active {
          background-color: rgba(59, 130, 246, 0.2);
          border-color: rgb(59, 130, 246);
          font-weight: 600;
        }

        .flag {
          font-size: 1.2rem;
        }

        .lang-name {
          display: none;
        }

        @media (min-width: 640px) {
          .lang-name {
            display: inline;
          }
        }

        /* Dark mode support */
        :global(.dark) .language-option:hover {
          background-color: rgba(59, 130, 246, 0.15);
        }

        :global(.dark) .language-option.active {
          background-color: rgba(59, 130, 246, 0.25);
        }
      `}</style>
    </div>
  )
}

export default LanguageSelector
