import {
  Hand,
  HandHelping,
  MessageCircle,
  // ...rest unchangedimport {
  Hand,
  MessageCircle,
  GraduationCap,
  Brain,
  Puzzle,
  Activity,
  Users,
  Video,
  BookOpen,
  Smile,
  type LucideIcon,
} from "lucide-react";

export const CLINIC = {
  name: "SM-International Rehabilitation Clinic",
  short: "SM-International Rehab",
  tagline: "Restoring Abilities. Inspiring Lives. Building Futures.",
  email: "sminternationalrehab@gmail.com",
  phone: "+250 795 623 240",
  phoneRaw: "+250 795 623 240",
  location: "Kigali, Rwanda",
  founder: "Mr. Samuel MBYAYINGABO",
  founderTitle: "Founder & Senior Occupational Therapist",
};

export type Service = { slug: string; title: string; icon: LucideIcon; summary: string; items: string[] };

export const SERVICES: Service[] = [
    { slug: "sign", title: "Sign Language Teaching", icon: HandHelping, summary: "Learn sign language to communicate with deaf and hard-of-hearing children, adults and families.",
    items: ["Rwandan Sign Language (RSL) classes", "Sign language for children", "Family and caregiver sign training", "Sign language for teachers and school staff", "Everyday sign vocabulary", "Individual and group sessions", "Online sign language lessons"] },
  { slug: "ot", title: "Occupational Therapy", icon: Hand, summary: "Building the skills for everyday independence at home, school and work.",
    items: ["Fine motor development", "Gross motor coordination", "Activities of Daily Living (ADLs)", "Sensory integration", "Handwriting and pre-writing skills", "Cognitive and executive functioning", "School readiness interventions", "Adaptive skills training"] },
  { slug: "slt", title: "Speech & Language Therapy", icon: MessageCircle, summary: "Helping every person find their voice and communicate with confidence.",
    items: ["Speech assessment and intervention", "Language development programs", "Communication skills training", "Articulation therapy", "Fluency therapy", "Social communication intervention", "Feeding and swallowing support", "Augmentative & Alternative Communication (AAC)"] },
  { slug: "sne", title: "Special Needs Education", icon: GraduationCap, summary: "Individualised learning support and inclusive education orientation.",
    items: ["Individualized Education Support", "Inclusive education orientation", "Academic support interventions", "Learning disability support", "School readiness programs", "Teacher and parent training", "Educational assessments", "Individualized Education Plans (IEPs)"] },
  { slug: "psych", title: "Psychological Assessment & Counseling", icon: Brain, summary: "Evaluations, counseling and trauma-informed mental health support.",
    items: ["Psychological evaluations", "Behavioral assessments", "Emotional and social assessments", "Counseling services", "Child and adolescent therapy", "Trauma-informed interventions", "Mental health support programs"] },
  { slug: "autism", title: "Autism & Depression Management", icon: Puzzle, summary: "Behavioural, social and emotional regulation programs for individuals and families.",
    items: ["Autism spectrum disorder interventions", "Behavioral therapy support", "Social skills training", "Emotional regulation programs", "Depression screening and management", "Parent support and guidance", "Individual therapeutic interventions"] },
  { slug: "physio", title: "Physiotherapy", icon: Activity, summary: "Restoring movement, strength and comfort through physical rehabilitation.",
    items: ["Physical rehabilitation", "Mobility and posture improvement", "Muscle strengthening", "Pain management", "Neurological rehabilitation", "Pediatric physiotherapy", "Injury recovery support"] },
  { slug: "family", title: "Family Therapy & Parent Support", icon: Users, summary: "Family-centred care that equips caregivers to support progress at home.",
    items: ["Family counseling", "Parent coaching and guidance", "Caregiver support programs", "Home intervention planning", "Family-centered rehabilitation approaches"] },
  { slug: "tele", title: "Teletherapy", icon: Video, summary: "Professional therapy and consultation from wherever you are.",
    items: ["Virtual therapy sessions", "Online counseling", "Parent consultation", "Distance intervention programs", "Remote educational support"] },
  { slug: "language", title: "Language Intervention Programs", icon: BookOpen, summary: "Early stimulation, literacy and bilingual language development.",
    items: ["Early language stimulation", "Reading and pre-reading interventions", "Communication development", "Bilingual language support", "Literacy enhancement programs"] },
  { slug: "recreation", title: "Recreation & After-School", icon: Smile, summary: "Inclusive play, sports, arts and homework support for students.",
    items: ["Recreational therapy activities", "Inclusive play sessions", "Sports and developmental games", "Homework support programs", "Social interaction activities", "Creative arts and music activities"] },
];

export const SUPPORT_AREAS = [
  "Occupational Therapy",
  "ADLs / Life Skills",
  "Sensory Regulation",
  "Fine-Motor Skills",
  "Communication Support",
  "School Participation",
  "Functional / Cognitive Skills",
  "Speech & Language Therapy",
  "Physiotherapy",
  "Psychological Support",
  "Special Needs Education",
];

export const REPORT_TYPES = [
  "Session note",
  "Assessment report",
  "Progress report",
  "Discharge summary",
  "Incident report",
  "Daily activity report",
];
