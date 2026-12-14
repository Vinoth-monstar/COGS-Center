import referenceData from './business-reference.json'
import selections from '../business-selection.json'

interface ReferenceValue { value: string; sourceId: string; note: string }
interface Source { id: string; url: string; label: string; kind: string }
export interface BusinessPhoto { id: string; src: string; alt: string; credit: string; sourceId: string; role: string; width: number; height: number }
interface ReferenceVideo { id: string; url: string; title: string; description: string; credit: string; sourceId: string; posterPhotoId: string; embedUrl?: string; src?: string }
interface Content { id: string; sourceId: string; kind: string; title: string; text: string; publishedAt: string; photoIds: string[]; videoIds: string[] }
interface BusinessReference { name: ReferenceValue; address: ReferenceValue; phone: ReferenceValue; email: ReferenceValue | null; website: ReferenceValue; action: ReferenceValue; actionLabel: string; photos: BusinessPhoto[]; videos: ReferenceVideo[]; sources: Source[]; content: Content[] }
const reference: BusinessReference = referenceData
const sourceById = new Map(reference.sources.map(source => [source.id, source]))
const selectedPhotos = reference.photos.filter(photo => selections.photoIds.includes(photo.id))
const photoById = new Map(selectedPhotos.map(photo => [photo.id, photo]))
export const doctorPortrait = photoById.get('post7_0')
const selectedContent = reference.content.filter(entry => entry.sourceId === reference.name.sourceId || entry.photoIds.some(id => selections.photoIds.includes(id)) || entry.videoIds.some(id => selections.videoIds.includes(id)))
const captions = selectedContent.map(entry => entry.text).join('\n')
// The contact fields are empty in the profile. These exact published values are
// projected from its selected business-owned captions, not copied into a second list.
const phone = reference.phone.value.trim() || captions.match(/\+91[\s-]*\d{5}[\s-]*\d{5}/)?.[0] || ''
const address = reference.address.value.trim() || captions.match(/Plot No\.[^\n]+/)?.[0].trim() || ''
const doctor = captions.match(/Dr\.\s*Prabudoss/)?.[0] || ''
const fullName = captions.match(/Chennai Obesity & Gastro Surgeons(?: Clinic)?/)?.[0] || reference.name.value
export const clinic = {
  name: reference.name.value,
  fullName,
  doctor,
  phone,
  callHref: phone ? `tel:${phone.replace(/[^+\d]/g, '')}` : reference.action.value,
  address,
  location: address.match(/Velachery,\s*Chennai/)?.[0] || '',
  directions: address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : '',
  social: reference.action.value,
  socialLabel: reference.actionLabel,
  email: reference.email?.value || '',
  website: reference.website.value,
}

export const topics = [
  { id: 'all', label: 'All topics' },
  { id: 'weight', label: 'Weight & nutrition' },
  { id: 'digestive', label: 'Digestive health' },
  { id: 'recovery', label: 'After surgery' },
  { id: 'wellbeing', label: 'Everyday wellbeing' },
] as const
export type Topic = typeof topics[number]['id']
export function isTopic(value: unknown): value is Topic { return topics.some(topic => topic.id === value) }

function editVideo(text: string): { title: string; summary: string; topic: Exclude<Topic, 'all'> } {
  if (/\bBMI\b/i.test(text)) return { title: 'Your health is more than a BMI number', summary: 'Body fat, muscle mass and visceral fat: understanding the bigger picture beyond weight and height.', topic: 'weight' }
  if (/IV Wellness|IV Therapy/i.test(text)) return { title: 'IV wellness therapy: is it for everyone?', summary: 'Medical need, potential risks and why an individual assessment matters before choosing IV therapy.', topic: 'wellbeing' }
  if (/Liver Health/i.test(text)) return { title: 'Let’s talk about liver health', summary: 'Fatty liver, liver function and when to discuss testing with your doctor.', topic: 'digestive' }
  if (/Appendix Surgery/i.test(text)) return { title: 'The first days after appendix surgery', summary: 'Questions about food, walking and caring for yourself during the first week of recovery.', topic: 'recovery' }
  if (/Hernia Surgery/i.test(text)) return { title: 'After hernia surgery: the first six weeks', summary: 'An introduction to everyday activity, lifting and following your surgeon’s recovery advice.', topic: 'recovery' }
  if (/Gallbladder Surgery/i.test(text)) return { title: 'Eating after gallbladder surgery', summary: 'Making sense of food choices and digestive changes after gallbladder removal.', topic: 'recovery' }
  if (/Medicine Box/i.test(text)) return { title: 'A safer medicine box at home', summary: 'Expiry dates, safe storage and why medicines should never be shared or self-prescribed.', topic: 'wellbeing' }
  if (/100 வயதிலும்|Healthy Ageing/i.test(text)) return { title: 'Healthy ageing starts with everyday habits', summary: 'Movement, food, sleep and looking after the ability to stay active as you grow older.', topic: 'wellbeing' }
  if (/Carbs/i.test(text)) return { title: 'Carbs, explained: simple vs complex', summary: 'Understanding carbohydrate choices, portions and the many factors that affect body weight.', topic: 'weight' }
  return { title: text.split('\n')[0], summary: 'Health information from COGS Centre. Speak with your doctor for advice about your own health.', topic: 'wellbeing' }
}

export const videos = reference.videos.filter(video => selections.videoIds.includes(video.id)).map(video => {
  const content = selectedContent.find(entry => entry.sourceId === video.sourceId)
  return {
    ...video,
    ...editVideo(video.title + '\n' + video.description),
    poster: photoById.get(video.posterPhotoId),
    sourceUrl: sourceById.get(video.sourceId)?.url || video.url,
    publishedAt: content?.publishedAt || '',
  }
})
export type HealthVideo = typeof videos[number]
export const featuredVideo = videos.find(video => /BMI/.test(video.title)) || videos[0]
export const previewVideos = videos.filter(video => video.id !== featuredVideo?.id).slice(0, 3)

export const community = selectedPhotos.filter(photo => photo.role !== 'video-poster').map(photo => {
  const content = selectedContent.find(entry => entry.sourceId === photo.sourceId)
  const text = content?.text || ''
  const title = /தீபாவளி/.test(text) ? 'Wishing you health and happiness this Diwali' : /சரஸ்வதி/.test(text) ? 'Saraswati Puja wishes from COGS' : /ஆயுதபூஜை/.test(text) ? 'Warm wishes for Ayudha Puja' : 'From the COGS community'
  return { ...photo, title, publishedAt: content?.publishedAt || '', sourceUrl: sourceById.get(photo.sourceId)?.url || clinic.social }
})
export function displayDate(value: string): string {
  if (!value) return ''
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(value))
}
export const mediaCredits = [...new Set(selectedPhotos.map(photo => photo.credit).filter(Boolean))]
