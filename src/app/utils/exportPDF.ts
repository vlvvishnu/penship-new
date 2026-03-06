import { jsPDF } from 'jspdf';
import { TitlePageData } from '@/app/components/editor/TitlePageEditor';
import { elementsToPlainTextString } from './pdfHelpers';

// Helper function to add title page to PDF
function addTitlePageToPDF(doc: jsPDF, titlePage: TitlePageData, scriptTitle: string) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Title (centered, upper third)
  doc.setFontSize(14);
  doc.setFont('courier', 'bold');
  const titleLines = doc.splitTextToSize(titlePage.title || scriptTitle, pageWidth - 80);
  let titleY = pageHeight / 3;
  
  titleLines.forEach((line: string) => {
    const titleWidth = doc.getTextWidth(line);
    doc.text(line, (pageWidth - titleWidth) / 2, titleY);
    titleY += 7;
  });
  
  // "Written by"
  titleY += 10;
  doc.setFontSize(12);
  doc.setFont('courier', 'normal');
  const writtenByText = 'Written by';
  const writtenByWidth = doc.getTextWidth(writtenByText);
  doc.text(writtenByText, (pageWidth - writtenByWidth) / 2, titleY);
  
  // Author name
  titleY += 7;
  const authorLines = doc.splitTextToSize(titlePage.writtenBy, pageWidth - 80);
  authorLines.forEach((line: string) => {
    const authorWidth = doc.getTextWidth(line);
    doc.text(line, (pageWidth - authorWidth) / 2, titleY);
    titleY += 6;
  });
  
  // Bottom section (contact info, date, draft)
  let bottomY = pageHeight - 40;
  
  // Contact
  if (titlePage.contact) {
    const contactLines = doc.splitTextToSize(titlePage.contact, 70);
    contactLines.forEach((line: string) => {
      doc.text(line, 20, bottomY);
      bottomY += 6;
    });
  }
  
  // Draft (right side, same level as contact)
  bottomY = pageHeight - 40;
  if (titlePage.draft) {
    const draftText = `Draft: ${titlePage.draft}`;
    const draftWidth = doc.getTextWidth(draftText);
    doc.text(draftText, pageWidth - 20 - draftWidth, bottomY);
    bottomY += 6;
  }
  
  // Date (right side)
  if (titlePage.date) {
    const dateWidth = doc.getTextWidth(titlePage.date);
    doc.text(titlePage.date, pageWidth - 20 - dateWidth, bottomY);
  }
  
  // Copyright notice (bottom center)
  if (titlePage.showCopyright) {
    const year = new Date().getFullYear();
    const copyrightText = `Copyright © ${year}`;
    const copyrightWidth = doc.getTextWidth(copyrightText);
    doc.setFontSize(10);
    doc.text(copyrightText, (pageWidth - copyrightWidth) / 2, pageHeight - 20);
  }
}

interface ExportPDFOptions {
  scriptTitle: string;
  scriptContent: any[];
  titlePage?: TitlePageData;
  includeTitlePage?: boolean;
  docType?: 'script' | 'super_doc';
  font?: string;
  fontSize?: number;
}

export function exportScriptAsPDF({ 
  scriptTitle, 
  scriptContent, 
  titlePage, 
  includeTitlePage = false,
  docType = 'script',
  font = 'Courier Prime',
  fontSize = 12,
}: ExportPDFOptions) {
  try {
    const doc = new jsPDF();
    
    // Add title page if enabled and it's a script
    if (includeTitlePage && titlePage && docType === 'script') {
      addTitlePageToPDF(doc, titlePage, scriptTitle);
      doc.addPage();
    }
    
    // Set font based on document type
    if (docType === 'super_doc') {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(fontSize);
    } else {
      doc.setFont('courier', 'normal');
      doc.setFontSize(12);
    }
    
    let rawContent = '';
    
    // Convert content based on document type
    if (docType === 'super_doc') {
      // For super docs, extract HTML content and convert to plain text
      if (scriptContent.length > 0 && scriptContent[0].content) {
        const htmlContent = scriptContent[0].content;
        // Strip HTML tags and convert to plain text
        const div = document.createElement('div');
        div.innerHTML = htmlContent;
        rawContent = div.textContent || div.innerText || '';
      }
    } else {
      // For scripts, use the screenplay formatter
      rawContent = elementsToPlainTextString(scriptContent);
    }
    
    // Add content to PDF
    const pageWidth = doc.internal.pageSize.getWidth();
    const maxWidth = docType === 'super_doc' ? pageWidth - 40 : 170;
    const startX = docType === 'super_doc' ? 20 : 20;
    
    const lines = doc.splitTextToSize(rawContent, maxWidth);
    let y = 20;
    const lineHeight = docType === 'super_doc' ? (fontSize * 0.5) : 6;
    
    for (const line of lines) {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(line, startX, y);
      y += lineHeight;
    }

    // Generate filename based on document type
    const cleanTitle = scriptTitle.replace(/[^a-z0-9]/gi, '_').substring(0, 50);
    const dateStr = new Date().toISOString().split('T')[0];
    const docTypeLabel = docType === 'super_doc' ? 'Document' : 'Script';
    const filename = `${cleanTitle}_${docTypeLabel}_${dateStr}.pdf`;
    
    // Download the PDF
    doc.save(filename);
    
    return { success: true, filename };
  } catch (error) {
    console.error('Error exporting PDF:', error);
    return { success: false, error };
  }
}