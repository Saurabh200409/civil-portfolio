// To add your own photos permanently:
// 1. Place engineer photo in public/engineer.jpg and set photo: "/engineer.jpg"
// 2. Place project photos in public/projects/ and set image: "/projects/main.jpg" and gallery: ["/projects/1.jpg", "/projects/2.jpg"]

export const engineer = {
  brand: "Livora",
  name: "Er. Aniket Deshmukh",
  qualification: "B.E. Civil · Licensed Structural Engineer",
  title: "Civil Engineer",
  city: "Nashik, Maharashtra",
  phone: "+91 98765 43210",
  email: "engineer@example.com",
  experience: 8,
  photo: "", // e.g. "/engineer.jpg"
  tagline: "Thoughtful residential engineering built with precision, strength, and timeless design.",
  about:
    "Over 8 years of specialized experience in architectural planning, structural engineering, cost estimation, and turnkey site execution for modern row houses and custom bungalows. Every project is delivered with strict quality control, structural safety, and transparent timelines.",
  services: [
    "Architectural Planning & 3D Elevation",
    "RCC Structural Design & Detailing",
    "Row House & Bungalow Construction",
    "Estimation, BOQ & Cost Optimization",
    "Turnkey Site Execution & Supervision",
  ],
};

export const PROJECT_CATEGORIES = ["All", "Row House", "Bungalow"];

export const projects = [
  {
    id: 1,
    title: "Green Valley Row Houses",
    category: "Row House",
    status: "Ongoing",
    location: "Mhasrul, Nashik",
    year: 2025,
    client: "Green Valley Estates",
    area: "12 Units · 16,800 sq.ft",
    progress: 65,
    description:
      "Contemporary 3BHK row house enclave featuring private front yards, covered parking, internal concrete roads, underground drainage, and landscaped common spaces.",
    highlights: [
      "Earthquake-resistant RCC framed structure",
      "Private courtyard and terrace sit-out",
      "Internal CC road & stormwater drainage",
    ],
    image: "",
    gallery: [],
  },
  {
    id: 2,
    title: "Sahyadri Courtyard Row Homes",
    category: "Row House",
    status: "Completed",
    location: "Gangapur Road, Nashik",
    year: 2024,
    client: "Desai Associates",
    area: "8 Units · 11,200 sq.ft",
    description:
      "Minimalist duplex row houses engineered for cross-ventilation and natural daylight, complete with rainwater harvesting and solar-ready roof layouts.",
    highlights: [
      "Optimized cross-ventilation & daylighting",
      "Rainwater harvesting & water-efficient plumbing",
      "Turnkey structural and finishing delivery",
    ],
    image: "",
    gallery: [],
  },
  {
    id: 3,
    title: "Anandwan Heritage Bungalow",
    category: "Bungalow",
    status: "Completed",
    location: "College Road, Nashik",
    year: 2023,
    client: "Mr. Kulkarni",
    area: "4,400 sq.ft",
    description:
      "Custom G+1 luxury bungalow combining clean white stucco volumes with warm stone cladding, double-height living spaces, and a cantilevered balcony.",
    highlights: [
      "Double-height living & dining volume",
      "Cantilevered slab engineering",
      "Premium waterproofing & thermal insulation",
    ],
    image: "",
    gallery: [],
  },
  {
    id: 4,
    title: "Serene Hills Villa Bungalow",
    category: "Bungalow",
    status: "Ongoing",
    location: "Trimbak Road, Nashik",
    year: 2025,
    client: "Private Residence",
    area: "5,200 sq.ft",
    progress: 45,
    description:
      "Spacious hillside bungalow designed around an open central lawn, featuring pergola deck seating, compound wall engineering, and modern elevation geometry.",
    highlights: [
      "Open-plan living overlooking garden deck",
      "Retaining wall & stepped site foundation",
      "Complete MEP & structural execution",
    ],
    image: "",
    gallery: [],
  },
];
