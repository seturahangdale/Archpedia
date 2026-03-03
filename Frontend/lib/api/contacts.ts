/**
 * Contacts API Layer
 * 
 * This module provides an abstraction layer for contact form submissions.
 * 
 * ⚠️ BACKEND INTEGRATION PENDING
 * Contact form submission requires backend implementation.
 * Currently returns demo responses only.
 */

export interface ContactData {
    name: string;
    email: string;
    phone: string;
    message: string;
    projectCode?: string;
}

export interface ContactResponse {
    success: boolean;
    message: string;
}

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Submit a contact form
 * 
 * ⚠️ BACKEND INTEGRATION PENDING
 * This function currently returns a demo response.
 * Real contact form processing requires backend implementation.
 * 
 * @param contactData - Contact form details
 * @returns Promise<ContactResponse>
 */
export async function submitContact(contactData: ContactData): Promise<ContactResponse> {
    await delay(600);

    // TODO: Replace with actual API call
    // const response = await fetch('/api/contacts', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(contactData)
    // });
    // return response.json();

    // Demo: Return mock response
    console.warn('⚠️ DEMO MODE: Contact form not actually submitted. Backend integration pending.');

    return {
        success: false, // Intentionally false to indicate demo mode
        message: 'Backend integration pending. Contact form will be functional after backend is connected.',
    };
}

/**
 * Fetch all contact submissions (Admin only)
 * 
 * ⚠️ BACKEND INTEGRATION PENDING
 * 
 * @returns Promise<any[]>
 */
export async function getContacts(): Promise<any[]> {
    await delay(400);

    // TODO: Replace with actual API call
    // const response = await fetch('/api/admin/contacts');
    // return response.json();

    // Demo: Return empty array
    console.warn('⚠️ DEMO MODE: No contacts available. Backend integration pending.');

    return [];
}
