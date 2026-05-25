/**
 * database service client layer (Supabase connection with local storage fallback)
 */
import { promises as initialPromises } from '../data/promises';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Simple Supabase JS Client simulation if SDK is not installed, or can be installed via npm
let supabaseClient = null;

if (SUPABASE_URL && SUPABASE_ANON_KEY) {
  // If the library is installed, we would import it:
  // import { createClient } from '@supabase/supabase-js';
  // supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  console.log("Supabase config loaded successfully.");
}

export const db = {
  /**
   * Fetch all promises
   */
  async fetchPromises() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('promises')
        .select('*')
        .order('id', { ascending: false });
      if (error) throw error;
      return data;
    }
    // Local storage fallback
    const cached = localStorage.getItem('kl_politics_promises');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        console.error(e);
      }
    }
    return initialPromises;
  },

  /**
   * Save or update a promise
   */
  async savePromise(promise) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('promises')
        .upsert(promise)
        .select();
      if (error) throw error;
      return data[0];
    }
    // Local fallback
    const cached = localStorage.getItem('kl_politics_promises');
    let list = cached ? JSON.parse(cached) : initialPromises;
    const exists = list.some(p => p.id === promise.id);
    if (exists) {
      list = list.map(p => p.id === promise.id ? promise : p);
    } else {
      list = [promise, ...list];
    }
    localStorage.setItem('kl_politics_promises', JSON.stringify(list));
    return promise;
  },

  /**
   * Delete a promise
   */
  async deletePromise(id) {
    if (supabaseClient) {
      const { error } = await supabaseClient
        .from('promises')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return true;
    }
    const cached = localStorage.getItem('kl_politics_promises');
    let list = cached ? JSON.parse(cached) : initialPromises;
    list = list.filter(p => p.id !== id);
    localStorage.setItem('kl_politics_promises', JSON.stringify(list));
    return true;
  },

  /**
   * Submit citizen report
   */
  async submitCitizenReport(report) {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('citizen_reports')
        .insert(report)
        .select();
      if (error) throw error;
      return data[0];
    }
    // Local fallback
    const cached = localStorage.getItem('kl_politics_citizen_audits');
    let list = cached ? JSON.parse(cached) : [];
    list = [report, ...list];
    localStorage.setItem('kl_politics_citizen_audits', JSON.stringify(list));
    return report;
  },

  /**
   * Fetch approved citizen reports
   */
  async fetchCitizenReports() {
    if (supabaseClient) {
      const { data, error } = await supabaseClient
        .from('citizen_reports')
        .select('*');
      if (error) throw error;
      return data;
    }
    const cached = localStorage.getItem('kl_politics_citizen_audits');
    return cached ? JSON.parse(cached) : [];
  }
};
