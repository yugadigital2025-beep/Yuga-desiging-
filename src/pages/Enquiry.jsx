
import { useState } from "react";
import { supabase } from "../lib/supabaseClient.js";

export default function Enquiry() {
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    email: "",
    service_name: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    setError("");

    const { error } = await supabase
      .from("enquiries")
      .insert([form]);

    if (error) {
      setError(error.message);
    } else {
      setSuccess("Thank you! Your enquiry has been submitted.");
      setForm({
        customer_name: "",
        phone: "",
        email: "",
        service_name: "",
        message: "",
      });
    }

    setLoading(false);
  }

  const services = [
    {
      number: "01",
      name: "Brand Identity",
      detail: "Distinctive logos and visual identities that make your brand unforgettable.",
      tag: "BRANDING",
    },
    {
      number: "02",
      name: "Creative Design",
      detail: "Beautiful graphics and creative visuals designed to make an impact.",
      tag: "DESIGN",
    },
    {
      number: "03",
      name: "Web Experiences",
      detail: "Elegant, modern websites built around your business goals.",
      tag: "DIGITAL",
    },
    {
      number: "04",
      name: "Print & Marketing",
      detail: "Premium print materials and marketing solutions for your business.",
      tag: "MARKETING",
    },
  ];

  return (
    <main className="lux-page" id="home">
      <header className="lux-header">
        <a href="#home" className="lux-logo">
          YUGA<span> DIGITAL.</span>
        </a>

        <nav className="lux-nav">
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>

        <a href="#contact" className="lux-header-btn">
          Let's Talk <span>↗</span>
        </a>
      </header>

      <section className="lux-hero">
        <div className="lux-hero-content">
          <p className="lux-eyebrow">
            <span>✦</span> INDEPENDENT CREATIVE STUDIO
          </p>

          <h1>
            Ideas deserve
            <br />
            <em>beautiful</em>
            <br />
            execution.
          </h1>

          <p className="lux-description">
            We bring imagination and strategy together to create
            exceptional brands, digital experiences and print designs.
          </p>

          <div className="lux-hero-actions">
            <a href="#contact" className="lux-primary-btn">
              Start a Project <span>↗</span>
            </a>
            <a href="#services" className="lux-text-link">
              Discover our work ↓
            </a>
          </div>

          <div className="lux-hero-note">
            <span>✦</span> DESIGN WITH PURPOSE. CREATE WITH PASSION.
          </div>
        </div>

        <div className="lux-hero-art">
          <div className="lux-art-frame">
            <div className="lux-art-top">
              <span>Y / D</span>
              <span>CREATIVE STUDIO</span>
            </div>

            <div className="lux-art-monogram">Y</div>

            <div className="lux-art-bottom">
              <span>THINK DIFFERENT.</span>
              <span>CREATE BETTER.</span>
            </div>
          </div>

          <div className="lux-gold-circle">EST. 2025</div>
          <div className="lux-floating-tag">ART MEETS STRATEGY ✦</div>
        </div>

        <div className="lux-hero-index">01 — 04</div>
      </section>

      <section className="lux-intro">
        <p className="lux-eyebrow">A CREATIVE PARTNER FOR YOUR BRAND</p>
        <h2>
          Not just design.
          <br />
          <em>A lasting impression.</em>
        </h2>
      </section>

      <section className="lux-services" id="services">
        <div className="lux-section-heading">
          <div>
            <p className="lux-eyebrow">WHAT WE DO</p>
            <h2>
              Creativity in
              <br />
              <em>every detail.</em>
            </h2>
          </div>

          <p className="lux-section-description">
            Thoughtful creative solutions that help ambitious
            businesses look different, feel different and grow.
          </p>
        </div>

        <div className="lux-service-grid">
          {services.map((service) => (
            <article className="lux-service-card" key={service.number}>
              <div className="lux-service-top">
                <span>{service.number}</span>
                <span>✳</span>
              </div>

              <p className="lux-service-tag">{service.tag}</p>
              <h3>{service.name}</h3>
              <p className="lux-service-detail">{service.detail}</p>

              <a href="#contact">
                Explore service <span>↗</span>
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="lux-about" id="about">
        <div className="lux-about-label">
          <span>✦</span> THE YUGA APPROACH
        </div>

        <div className="lux-about-content">
          <h2>
            Your vision.
            <br />
            <em>Our imagination.</em>
            <br />
            One beautiful result.
          </h2>

          <div className="lux-about-text">
            <p>
              Every great brand begins with an idea. We believe
              that idea deserves thoughtful design and exceptional
              execution.
            </p>
            <p>
              At YUGA DIGITAL, we combine creativity, clarity and
              attention to detail to turn your vision into something
              meaningful.
            </p>
            <a href="#contact" className="lux-text-link">
              Let's create together ↗
            </a>
          </div>
        </div>
      </section>

      <section className="lux-contact" id="contact">
        <div className="lux-contact-info">
          <p className="lux-eyebrow">HAVE SOMETHING IN MIND?</p>

          <h2>
            Let's make
            <br />
            something
            <br />
            <em>remarkable.</em>
          </h2>

          <p>
            Tell us about your idea. We'd love to hear about your
            project and explore what we can create together.
          </p>

          <div className="lux-contact-label">
            YUGA DIGITAL
            <span>CREATIVE STUDIO · INDIA</span>
          </div>
        </div>

        <form className="lux-form" onSubmit={handleSubmit}>
          <p className="lux-form-eyebrow">PROJECT ENQUIRY</p>
          <h3>Start a conversation.</h3>
          <p className="lux-form-description">
            Share a few details and we'll take it from here.
          </p>

          <label>Your Name</label>
          <input
            name="customer_name"
            value={form.customer_name}
            onChange={handleChange}
            placeholder="Your full name"
            required
          />

          <label>Phone Number</label>
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="Your phone number"
            required
          />

          <label>Email Address</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Your email address"
          />

          <label>What do you need?</label>
          <select
            name="service_name"
            value={form.service_name}
            onChange={handleChange}
            required
          >
            <option value="">Select a service</option>
            <option value="Graphic Design">Graphic Design</option>
            <option value="Logo Design">Logo Design</option>
            <option value="Website Design">Website Design</option>
            <option value="Digital Marketing">Digital Marketing</option>
            <option value="Printing Services">Printing Services</option>
          </select>

          <label>Tell us about your project</label>
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="A little about your idea..."
            rows="4"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Send Your Enquiry ↗"}
          </button>

          {success && <p className="lux-success">{success}</p>}
          {error && <p className="lux-error">{error}</p>}

          <p className="lux-form-footer">
            ✦ Your ideas are in good hands.
          </p>
        </form>
      </section>

      <footer className="lux-footer">
        <a href="#home" className="lux-logo">
          YUGA<span> DIGITAL.</span>
        </a>

        <p>© {new Date().getFullYear()} YUGA DIGITAL. MADE FOR WHAT'S NEXT.</p>

        <a href="#home">Back to top ↑</a>
      </footer>
    </main>
  );
}
