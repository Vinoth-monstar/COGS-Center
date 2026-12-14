// Search and AI-answer-engine settings for this app, written by MonstarX's SEO/GEO settings.
//
// Change them in Preview → SEO/GEO or through the authorized builder SEO tools, not here: every save replaces this file. The managed helper
// src/lib/monstarx/seo.ts turns them into the <head> of every page, /robots.txt, /sitemap.xml and /llms.txt.

import type { SeoConfig } from '@/lib/monstarx/seo'

export const seo: SeoConfig = {
  "siteUrl": "",
  "siteName": "COGS Centre",
  "defaultTitle": "Obesity & Gastro Care in Chennai | COGS Centre",
  "titleTemplate": "%s | COGS Centre",
  "defaultDescription": "Meet Dr. Prabudoss at COGS Centre in Velachery, Chennai. Explore obesity and digestive health care, watch Tamil health guides and contact the clinic.",
  "keywords": [],
  "locale": "en",
  "themeColor": "",
  "image": "/cogs-centre.jpg",
  "imageAlt": "Dr. Prabudoss of COGS Centre, providing obesity and gastro care in Velachery, Chennai.",
  "twitterSite": "",
  "twitterCard": "summary_large_image",
  "indexable": false,
  "robots": {
    "mode": "allow",
    "disallow": [],
    "aiCrawlers": "allow",
    "custom": ""
  },
  "sitemap": {
    "enabled": true,
    "exclude": [],
    "extra": []
  },
  "llms": {
    "enabled": true,
    "summary": "",
    "notes": ""
  },
  "organization": {
    "name": "COGS Centre",
    "type": "Organization",
    "logo": null,
    "sameAs": [],
    "email": "",
    "phone": "",
    "address": ""
  },
  "verification": {
    "google": "",
    "bing": "",
    "yandex": "",
    "pinterest": ""
  },
  "faq": [],
  "pages": [
    {
      "path": "/",
      "title": "Obesity & Gastro Care in Chennai",
      "description": "Meet Dr. Prabudoss at COGS Centre in Velachery, Chennai. Explore obesity and digestive health care, watch Tamil health guides and contact the clinic.",
      "summary": "COGS Centre is Chennai Obesity & Gastro Surgeons Clinic in Velachery, Chennai. The site introduces the clinic, shares Tamil health-awareness videos from Dr. Prabudoss, and provides its published phone number and address."
    },
    {
      "path": "/apple-touch-icon.png"
    },
    {
      "path": "/cogs-centre.jpg"
    },
    {
      "path": "/favicon.ico"
    },
    {
      "path": "/health-library",
      "title": "Tamil Health Videos with Dr. Prabudoss",
      "description": "Watch Dr. Prabudoss’s Tamil videos on weight, nutrition, liver health and recovery after surgery in the COGS Centre health library.",
      "summary": "A topic-based library of nine COGS Centre health-awareness reels, each linked to its original Instagram post. The videos provide general information rather than personal medical advice."
    },
    {
      "path": "/llms.txt"
    },
    {
      "path": "/robots.txt"
    },
    {
      "path": "/sitemap.xml"
    },
    {
      "path": "/visit",
      "title": "Visit the Clinic in Velachery, Chennai",
      "description": "Find COGS Centre in Velachery, Chennai. Get the clinic address, phone number and directions, and call to ask about a consultation with Dr. Prabudoss.",
      "summary": "Plan a visit to COGS Centre using the clinic’s published address and phone number. Contact the clinic directly for availability and consultation fees."
    }
  ],
  "paths": [
    "/",
    "/apple-touch-icon.png",
    "/cogs-centre.jpg",
    "/favicon.ico",
    "/health-library",
    "/llms.txt",
    "/robots.txt",
    "/sitemap.xml",
    "/visit"
  ]
}

export default seo
