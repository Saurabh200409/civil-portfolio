// Folder structure inside public/master/ (automatically detected on dev & Vercel build):
// - public/master/engineer/                  -> Engineer portrait shown on Home right side
// - public/master/<folder>/card/             -> Home card photo & front detail photo
// - public/master/<folder>/gallery/          -> All project photos shown inside the project page
// - public/master/<folder>/video/            -> All project videos shown inside the project page

export const engineer = {
  brand: "Livora",
  name: "Er. Aniket Deshmukh",
  title: "Civil Engineer",
  city: "Sinnar, Nashik, Maharashtra",
  phone: "+91 98765 43210",
  email: "engineer@example.com",
  experience: 8,
  photo: "",
  tagline: "Thoughtful residential engineering built with precision, strength, and timeless design.",
  about:
    "Over 8 years of specialized experience in architectural planning, structural engineering, cost estimation, and turnkey site execution for modern row houses and custom bungalows. Every project is delivered with strict quality control, structural safety, and transparent timelines.",
  services: [
    "RCC Structural Design & Detailing",
    "Row House & Bungalow Construction",
    "Estimation, BOQ & Cost Optimization",
  ],
};

export const projects = [
  {
    id: 2,
    folder: "vakratund-niwas",
    title: "Vakratund Niwas",
    category: "Bungalow",
    location: "Sinnar, Nashik",
    year: 2025,
    plotArea: "1,633.5 sq.ft",
    builtArea: "2,400 sq.ft",
    description:
      "Contemporary G+1 courtyard bungalow engineered for cross-ventilation and natural daylight, complete with rainwater harvesting and solar-ready roof layouts.",
    image: "",
    gallery: [],
  },
  {
    id: 3,
    folder: "anandwan-heritage-bungalow",
    title: "Anandwan Heritage Bungalow",
    category: "Bungalow",
    location: "College Road, Nashik",
    year: 2023,
    plotArea: "5,500 sq.ft",
    builtArea: "4,400 sq.ft",
    description:
      "Custom G+1 luxury bungalow combining clean white stucco volumes with warm stone cladding, double-height living spaces, and a cantilevered balcony.",
    image: "",
    gallery: [],
  },
  {
    id: 4,
    folder: "serene-hills-villa-bungalow",
    title: "Serene Hills Villa Bungalow",
    category: "Bungalow",
    location: "Trimbak Road, Nashik",
    year: 2025,
    plotArea: "6,400 sq.ft",
    builtArea: "5,200 sq.ft",
    description:
      "Spacious hillside bungalow designed around an open central lawn, featuring pergola deck seating, compound wall engineering, and modern elevation geometry.",
    image: "",
    gallery: [],
  },
];
