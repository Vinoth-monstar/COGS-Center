// Search and AI-answer-engine settings for this app, written by MonstarX's SEO/GEO settings.
//
// Change them in Preview → SEO/GEO or through the authorized builder SEO tools, not here: every save replaces this file. The managed helper
// src/lib/monstarx/seo.ts turns them into the <head> of every page, /robots.txt, /sitemap.xml and /llms.txt.

import type { SeoConfig } from '@/lib/monstarx/seo'

export const seo: SeoConfig = {
  "siteUrl": "",
  "siteName": "COGS Centre",
  "defaultTitle": "COGS Centre | Obesity & Gastro Care in Chennai",
  "titleTemplate": "%s · COGS Centre",
  "defaultDescription": "Get to know COGS Centre in Velachery, Chennai. Explore Tamil health explanations from Dr. Prabudoss and contact the clinic for consultation enquiries.",
  "keywords": [],
  "locale": "en",
  "themeColor": "",
  "image": null,
  "imageAlt": "",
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
      "title": "COGS Centre | Your Health, Better Understood",
      "description": "Obesity and gastro care in Velachery, Chennai. Explore Dr. Prabudoss’s Tamil health guidance and call COGS Centre for a consultation enquiry.",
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
      "title": "Tamil Health Video Library",
      "description": "Watch Dr. Prabudoss’s explanations on weight, nutrition, liver health, recovery after surgery and everyday wellbeing from COGS Centre.",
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
      "title": "Visit COGS Centre in Velachery, Chennai",
      "description": "Find COGS Centre’s address in Velachery, Chennai. Call the clinic for consultation enquiries, get directions and prepare for your visit.",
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
