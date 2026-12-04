// नवीन project add करायचा असेल तर फक्त इथे एक object add करा.
// image: public/projects/ फोल्डरमध्ये फोटो टाका आणि "/projects/photo1.jpg" असं लिहा (optional).
export const engineer = {
  brand: "Livora",
  name: "Er. Aniket Deshmukh",
  title: "Civil Engineer",
  city: "Nashik, Maharashtra",
  phone: "+91 98765 43210",
  email: "engineer@example.com",
  experience: 8,
  about:
    "Residential, commercial ani infrastructure projects chya design, estimation ani site execution madhe 8 varshancha anubhav. Quality, safety ani vel-var delivery he majhe pramukh dhyey.",
  services: ["Structural Design", "Site Execution", "Estimation & Costing", "Project Management", "Road & Drainage Work"],
};

export const projects = [
  {
    id: 1, title: "Sai Residency – G+4 Apartment", status: "Completed",
    category: "Residential", location: "Gangapur Road, Nashik", year: 2023,
    client: "Sai Developers", area: "18,500 sq.ft",
    description: "RCC framed G+4 residential building with 20 flats, parking and rainwater harvesting.",
    image: "",
  },
  {
    id: 2, title: "City Mall Extension", status: "Ongoing",
    category: "Commercial", location: "College Road, Nashik", year: 2025,
    client: "Kulkarni Group", area: "42,000 sq.ft", progress: 65,
    description: "Three-floor commercial extension with basement parking. Slab work of 2nd floor in progress.",
    image: "",
  },
  {
    id: 3, title: "Village Road & Culvert Work", status: "Completed",
    category: "Infrastructure", location: "Igatpuri, Nashik", year: 2022,
    client: "Zilla Parishad", area: "3.2 km",
    description: "Construction of CC road with two box culverts and side drains.",
    image: "",
  },
  {
    id: 4, title: "Green Valley Bungalows", status: "Ongoing",
    category: "Residential", location: "Mhasrul, Nashik", year: 2025,
    client: "Private", area: "12 bungalows", progress: 40,
    description: "Row bungalow scheme with internal roads, drainage and compound wall.",
    image: "",
  },
];
