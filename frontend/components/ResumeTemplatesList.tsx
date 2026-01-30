import React from 'react';
import { TEMPLATES } from './constants/templates';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

import { ResumeData } from '../types/resume';

export interface ResumeTemplateOption {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  previewData?: ResumeData;
}

interface ResumeTemplatesListProps {
  templates: ResumeTemplateOption[];
  selectedTemplate: string;
  onSelect: (id: string) => void;
}

const NextArrow: React.FC = (props) => {
  const { onClick } = props as { onClick?: () => void };
  return (
    <button
      className="slick-next absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-300 rounded-full shadow p-2 hover:bg-blue-50 transition"
      onClick={onClick}
      aria-label="Next template"
      type="button"
    >
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
    </button>
  );
};

const PrevArrow: React.FC = (props) => {
  const { onClick } = props as { onClick?: () => void };
  return (
    <button
      className="slick-prev absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white border border-gray-300 rounded-full shadow p-2 hover:bg-blue-50 transition"
      onClick={onClick}
      aria-label="Previous template"
      type="button"
    >
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
      </svg>
    </button>
  );
};

const ResumeTemplatesList: React.FC<ResumeTemplatesListProps> = ({
  templates,
  selectedTemplate,
  onSelect,
}) => {
  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PrevArrow />,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 640, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <Slider {...settings} className="template-slider py-2">
      {templates.map((template) => {
        const TemplateComponent = TEMPLATES.find((t: any) => t.id === template.id)?.component;
        return (
          <div
            key={template.id}
            tabIndex={0}
            role="button"
            aria-pressed={selectedTemplate === template.id}
            onClick={() => onSelect(template.id)}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') onSelect(template.id);
            }}
            className={`relative cursor-pointer rounded-2xl border-2 transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-blue-400
              ${selectedTemplate === template.id
                ? 'border-blue-600 bg-blue-50 shadow-xl scale-105'
                : 'border-gray-200 bg-white hover:border-blue-400 hover:bg-blue-50/40'}`}
            style={{ minHeight: 420 }}
          >
            <div className="p-4 flex flex-col items-center">
              <div className="aspect-[3/4] bg-gray-50 rounded-xl mb-4 flex items-center justify-center overflow-hidden border border-gray-200 shadow-inner w-full">
                {TemplateComponent && template.previewData ? (
                  <div className="w-full h-full scale-90 origin-top">
                    <TemplateComponent resumeData={template.previewData} />
                  </div>
                ) : (
                  <div className="text-gray-400 text-sm">Template Preview</div>
                )}
              </div>
              {/* Category Badge */}
              {(template as any).category === 'ats' && (
                <span className="absolute top-3 left-3 bg-green-600 text-white rounded-full px-2 py-0.5 text-xs font-semibold shadow">
                  ✅ ATS
                </span>
              )}
              {(template as any).category === 'modern' && (
                <span className="absolute top-3 left-3 bg-purple-600 text-white rounded-full px-2 py-0.5 text-xs font-semibold shadow">
                  🎨 Modern
                </span>
              )}
              <h3 className="font-bold text-blue-900 text-lg mb-1 text-center">{template.name}</h3>
              <p className="text-xs text-gray-600 mb-2 text-center line-clamp-2">{template.description}</p>
              <div className="flex gap-2 mt-2">
                <div
                  className="w-4 h-4 rounded-full border-2 border-gray-300"
                  style={{ backgroundColor: template.colors.primary }}
                  title="Primary color"
                ></div>
                <div
                  className="w-4 h-4 rounded-full border-2 border-gray-300"
                  style={{ backgroundColor: template.colors.secondary }}
                  title="Secondary color"
                ></div>
                <div
                  className="w-4 h-4 rounded-full border-2 border-gray-300"
                  style={{ backgroundColor: template.colors.accent }}
                  title="Accent color"
                ></div>
              </div>
              {selectedTemplate === template.id && (
                <span className="absolute top-3 right-3 bg-blue-600 text-white rounded-full px-2 py-0.5 text-xs font-semibold shadow flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Selected
                </span>
              )}
            </div>
          </div>
        );
      })}
    </Slider>
  );
};

export default ResumeTemplatesList;