/**
 * Utility functions for converting screenplay elements to clean plain text
 * for PDF generation without any HTML tags, colors, or formatting
 */

import { ScriptElement } from '@/types/screenplay';

/**
 * Converts HTML content to clean plain text
 * Strips ALL HTML tags, entities, and formatting
 */
export function htmlToPlainText(html: string): string {
  if (!html) return '';

  // Create a temporary div to parse HTML
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;

  // Extract text content (automatically strips all HTML tags)
  let plainText = tempDiv.textContent || tempDiv.innerText || '';

  // Clean up special characters
  plainText = plainText
    // Replace box-drawing characters with regular pipe
    .replace(/[│┤├─┼]/g, '|')
    // Replace non-breaking spaces
    .replace(/\u00A0/g, ' ')
    // Replace multiple spaces with single space
    .replace(/  +/g, ' ')
    // Trim whitespace from each line
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    // Remove excessive blank lines (more than 2 consecutive)
    .replace(/\n{3,}/g, '\n\n');

  return plainText.trim();
}

/**
 * Converts screenplay elements to clean plain text array
 * Each element becomes clean text without any HTML
 */
export function elementsToPlainText(elements: ScriptElement[]): string[] {
  return elements
    .map(element => htmlToPlainText(element.content || ''))
    .filter(text => text.trim().length > 0);
}

/**
 * Converts screenplay elements to a single plain text string
 * Joins all elements with double line breaks
 */
export function elementsToPlainTextString(elements: ScriptElement[]): string {
  return elementsToPlainText(elements).join('\n\n');
}

/**
 * Gets clean plain text for a single element
 */
export function getElementPlainText(element: ScriptElement): string {
  return htmlToPlainText(element.content || '');
}
