'use client';

import { useState, useEffect, createContext, useContext, ReactNode } from 'react';

export interface SiteData {
  candidate: {
    id: string;
    name: string;
    photoUrl: string;
    bannerUrl: string;
    description: string;
    info: string;
  } | null;
  proposals: any[];
  projects: any[];
  videos: any[];
  news: any[];
  trajectory: any[];
  supporterVoices: any[];
  supporterWall: any[];
  gallery: any[];
  events: any[];
  socialLinks: any[];
  documents: any[];
  faqs: any[];
}

const SiteDataContext = createContext<SiteData | null>(null);

export function SiteDataProvider({ children, data }: { children: ReactNode; data: SiteData | null }) {
  return <SiteDataContext.Provider value={data}>{children}</SiteDataContext.Provider>;
}

export function useSiteData(): SiteData {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    return {
      candidate: null,
      proposals: [],
      projects: [],
      videos: [],
      news: [],
      trajectory: [],
      supporterVoices: [],
      supporterWall: [],
      gallery: [],
      events: [],
      socialLinks: [],
      documents: [],
      faqs: [],
    };
  }
  return ctx;
}
