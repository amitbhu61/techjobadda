import React from 'react';
import { ResumeData } from '../types/resume';

// Props for individual templates
interface TemplateProps {
  resumeData: ResumeData;
}

// Props for the ResumeTemplate component
export interface ResumeTemplateProps {
  resumeData: ResumeData; // Data to populate the resume
  template?: React.ForwardRefExoticComponent<TemplateProps & React.RefAttributes<HTMLDivElement>>; // Template component
  onDownload?: () => void; // Optional callback for download button
}

const ResumeTemplate: React.FC<ResumeTemplateProps> = ({ resumeData, template: TemplateComponent, onDownload }) => {
  if (!TemplateComponent) {
    return <div>No template selected</div>;
  }

  return (
    <div className="p-4 border rounded-lg shadow-md max-w-screen-lg mx-auto">
      {/* Render the selected template with forwarded ref */}
      <TemplateComponent ref={React.createRef()} resumeData={resumeData} />

      {/* Download button, hidden in print view */}
      {onDownload && (
        <button
          onClick={onDownload}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 print:hidden"
        >
          Download PDF
        </button>
      )}

      {/* Print styles */}
      <style>{`
        @media print {
          .print:hidden {
            display: none;
          }
          body {
            margin: 0;
            padding: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default ResumeTemplate;
