import { useState } from "react";
import { Navbar, Nav, Container, Row, Col, Card, Badge, Button, Modal, ProgressBar, ButtonGroup } from "react-bootstrap";
import { engineer, projects } from "./data/projects";

const FILTERS = ["All", "Ongoing", "Completed"];

function Thumb({ p, tall }) {
  const h = tall ? "h-64" : "h-48";
  return p.image ? (
    <img src={p.image} alt={p.title} className={`w-full ${h} object-cover`} />
  ) : (
    <div className={`w-full ${h} flex items-end p-3 text-white/70 text-sm`}
      style={{ background: "repeating-linear-gradient(135deg,#2b3943,#2b3943 14px,#33444f 14px,#33444f 28px)" }}>
      {p.category}
    </div>
  );
}

function StatusBadge({ status }) {
  const ongoing = status === "Ongoing";
  return (
    <Badge bg="" className={`px-3 py-2 rounded-sm font-semibold ${ongoing ? "bg-amber-400 text-slate-900" : "bg-emerald-700 text-white"}`}>
      {status}
    </Badge>
  );
}

export default function App() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState(null);
  const shown = projects.filter((p) => filter === "All" || p.status === filter);
  const count = (s) => projects.filter((p) => p.status === s).length;

  return (
    <div className="bg-stone-100 text-slate-800 min-h-screen">
      <Navbar expand="md" className="bg-slate-900 sticky-top" variant="dark">
        <Container>
          <Navbar.Brand href="#home" className="font-bold tracking-tight">{engineer.name}</Navbar.Brand>
          <Navbar.Toggle aria-controls="nav" />
          <Navbar.Collapse id="nav">
            <Nav className="ms-auto">
              <Nav.Link href="#projects">Projects</Nav.Link>
              <Nav.Link href="#about">About</Nav.Link>
              <Nav.Link href="#contact">Contact</Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Hero */}
      <header id="home" className="bg-slate-900 text-white py-20">
        <Container>
          <Row className="align-items-end g-5">
            <Col md={7}>
              <p className="text-amber-400 mb-3">{engineer.title} · {engineer.city}</p>
              <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
                Pahije tithe majboot construction.
              </h1>
              <p className="mt-4 text-slate-300 max-w-xl">{engineer.about}</p>
              <Button href="#projects" className="mt-3 !bg-amber-400 !border-amber-400 !text-slate-900 font-semibold">
                Projects pahा
              </Button>
            </Col>
            <Col md={5}>
              <div className="grid grid-cols-3 gap-3 text-center">
                {[[engineer.experience + "+", "Years"], [count("Completed"), "Completed"], [count("Ongoing"), "Ongoing"]].map(([n, l]) => (
                  <div key={l} className="border border-slate-600 py-4">
                    <div className="text-3xl font-bold text-amber-400">{n}</div>
                    <div className="text-sm text-slate-300">{l}</div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>
        </Container>
      </header>

      {/* Projects */}
      <section id="projects" className="py-16">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <h2 className="text-3xl font-bold">Projects</h2>
            <ButtonGroup aria-label="Filter projects">
              {FILTERS.map((f) => (
                <Button key={f} variant={filter === f ? "dark" : "outline-dark"} onClick={() => setFilter(f)}>{f}</Button>
              ))}
            </ButtonGroup>
          </div>
          {shown.length === 0 && <p>Ya category madhe ajun project nahi.</p>}
          <Row className="g-4">
            {shown.map((p) => (
              <Col key={p.id} md={6} lg={4}>
                <Card className="h-100 rounded-none border-slate-300 shadow-sm" role="button" onClick={() => setSelected(p)}>
                  <Thumb p={p} />
                  <Card.Body>
                    <div className="mb-2"><StatusBadge status={p.status} /></div>
                    <Card.Title className="font-bold">{p.title}</Card.Title>
                    <Card.Text className="text-slate-600 mb-2">{p.location} · {p.year}</Card.Text>
                    {p.status === "Ongoing" && (
                      <ProgressBar now={p.progress} label={`${p.progress}%`} variant="warning" />
                    )}
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Container>
      </section>

      {/* About */}
      <section id="about" className="py-16 bg-white">
        <Container>
          <Row className="g-5">
            <Col md={6}>
              <h2 className="text-3xl font-bold mb-3">About</h2>
              <p className="text-slate-600">{engineer.about}</p>
            </Col>
            <Col md={6}>
              <h3 className="text-xl font-semibold mb-3">Services</h3>
              <ul className="space-y-2 list-none p-0">
                {engineer.services.map((s) => (
                  <li key={s} className="border-l-4 border-amber-400 pl-3">{s}</li>
                ))}
              </ul>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Contact */}
      <section id="contact" className="py-16 bg-slate-900 text-white">
        <Container>
          <h2 className="text-3xl font-bold mb-3">Contact</h2>
          <p className="text-slate-300">Navin project sathi sampark kara.</p>
          <div className="flex flex-wrap gap-3 mt-3">
            <Button href={`tel:${engineer.phone}`} variant="light">Call {engineer.phone}</Button>
            <Button href={`mailto:${engineer.email}`} variant="outline-light">{engineer.email}</Button>
          </div>
        </Container>
      </section>

      <footer className="py-4 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} {engineer.name}
      </footer>

      {/* Project detail */}
      <Modal show={!!selected} onHide={() => setSelected(null)} centered size="lg">
        {selected && (
          <>
            <Modal.Header closeButton><Modal.Title>{selected.title}</Modal.Title></Modal.Header>
            <Modal.Body>
              <Thumb p={selected} tall />
              <div className="mt-3 mb-2"><StatusBadge status={selected.status} /></div>
              <p>{selected.description}</p>
              <Row className="text-sm g-2">
                {[["Location", selected.location], ["Year", selected.year], ["Client", selected.client], ["Area / Scale", selected.area], ["Type", selected.category]].map(([k, v]) => (
                  <Col xs={6} key={k}><strong>{k}:</strong> {v}</Col>
                ))}
              </Row>
              {selected.status === "Ongoing" && (
                <ProgressBar className="mt-3" now={selected.progress} label={`${selected.progress}% complete`} variant="warning" />
              )}
            </Modal.Body>
          </>
        )}
      </Modal>
    </div>
  );
}
