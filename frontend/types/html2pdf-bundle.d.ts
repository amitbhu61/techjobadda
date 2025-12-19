declare module 'html2pdf.js/dist/html2pdf.bundle.min.js' {
  const html2pdf: any; // Using any because the upstream @types package doesn't export the bundle path.
  export default html2pdf;
}