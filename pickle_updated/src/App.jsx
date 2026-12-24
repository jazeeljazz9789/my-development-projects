import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import pickleImg from '../images/pickle.png';
import heroBannerImg from '../images/new Pickle background .jpg';
import bottleJarImg from '../images/hero-bottle-jar.png';
import leavesImg from '../images/hero-leaves.png';
import garlicImg from '../images/hero-garlic.png';
import spicesImg from '../images/hero-spices.png';

gsap.registerPlugin(ScrollTrigger);

const products = [
  { id: 1, name: "MANGO PICKLE", desc: "Fresh and authentic mangoes perfectly balancing sweet and spicy notes. Vibrant aromas meet a smooth, velvety texture.", img: pickleImg },
  { id: 2, name: "LEMON PICKLE", desc: "Tangy and citrusy lemons aged with traditional spices. A burst of flavor in every bite.", img: pickleImg },
  { id: 3, name: "GARLIC PICKLE", desc: "Bold garlic cloves roasted and pickled with secret family spices. Rich and aromatic.", img: pickleImg },
  { id: 4, name: "MIXED PICKLE", desc: "A symphony of vegetables and spices. The ultimate traditional accompaniment.", img: pickleImg }
];

export default function App() {
  const wrapperRef = useRef(null);
  const jarsContainerRef = useRef(null);
  const jarsRef = useRef([]);
  const lifestyleRef = useRef(null);
  const lifestyleImgRef = useRef(null);
  const gridRef = useRef(null);
  const cardsRef = useRef([]);

  useEffect(() => {
    let ctx = gsap.context(() => {

      // 1. Initial Jar States
      jarsRef.current.forEach((jar, i) => {
        if (i === 0) {
          // Center
          gsap.set(jar, { xPercent: 0, scale: 1, rotation: 0, opacity: 1 });
        } else if (i === 1) {
          // Waiting on right (invisible)
          gsap.set(jar, { xPercent: 80, scale: 0.75, rotation: 10, opacity: 0 });
        } else {
          // Hidden further right
          gsap.set(jar, { xPercent: 130, scale: 0.6, rotation: 15, opacity: 0 });
        }
      });

      // 2. Timeline for moving the jars while the wrapper scrolls
      const tl = gsap.timeline();

      // We have products.length sections. The transition happens between them.
      // We will create equal duration steps in the timeline.
      products.forEach((_, i) => {
        if (i === 0) return; // First is already centered

        // The previous jar moves left and scales down
        tl.to(jarsRef.current[i - 1], {
          xPercent: -80,
          scale: 0.75,
          rotation: -10,
          opacity: 0.5,
          ease: "power1.inOut"
        }, i - 1);

        // The current jar comes to center
        tl.to(jarsRef.current[i], {
          xPercent: 0,
          scale: 1,
          rotation: 0,
          opacity: 1,
          ease: "power1.inOut"
        }, i - 1);

        // Push the jar that was already left further away to fade completely
        if (i > 1) {
          tl.to(jarsRef.current[i - 2], {
            xPercent: -130,
            scale: 0.6,
            opacity: 0,
            ease: "power1.inOut"
          }, i - 1);
        }

        // Pull the next jar into the right-side waiting position (invisible)
        if (i < products.length - 1) {
          tl.to(jarsRef.current[i + 1], {
            xPercent: 80,
            scale: 0.75,
            rotation: 10,
            opacity: 0,
            ease: "power1.inOut"
          }, i - 1);
        }
      });

      // 3. Pin the Jars container while the Wrapper scrolls
      // The wrapper has products.length * 100vh height.
      // We pin the jars container for exactly the scroll distance of (products.length - 1) * 100vh
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: "top top",
        end: `bottom bottom`, // Pins until the bottom of the wrapper hits the bottom of the viewport
        pin: jarsContainerRef.current,
        animation: tl,
        scrub: 1, // Smooth scrub
      });

      // 4. Lifestyle Product Cutout Animation
      gsap.fromTo(lifestyleImgRef.current,
        { y: 100, scale: 0.9, rotation: 0 },
        {
          y: -50,
          scale: 1,
          rotation: 3,
          ease: "none",
          scrollTrigger: {
            trigger: lifestyleRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1
          }
        }
      );

      gsap.fromTo(".lifestyle-title",
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          scrollTrigger: {
            trigger: lifestyleRef.current,
            start: "top 60%",
            toggleActions: "play none none reverse"
          }
        }
      );

      gsap.fromTo(".lifestyle-subtitle",
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          delay: 0.3,
          scrollTrigger: {
            trigger: lifestyleRef.current,
            start: "top 60%",
            toggleActions: "play none none reverse"
          }
        }
      );

      // 5. Grid Reveal
      const gridTl = gsap.timeline({
        scrollTrigger: {
          trigger: gridRef.current,
          start: "top 70%",
        }
      });

      gridTl.fromTo(".explore-title-inner",
        { yPercent: 100 },
        { yPercent: 0, duration: 1, ease: "power4.out" }
      )
        .to(cardsRef.current, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: "power3.out"
        }, "-=0.5");

    });

    return () => ctx.revert();
  }, []);

  return (
    <>
      <nav className="nav">
        <div className="nav-logo">KK PICKLE</div>
        <div className="nav-links">
          <span>Shop</span>
          <span>Our Story</span>
          <span>Pickles</span>
        </div>
        <div className="nav-right">Cart</div>
      </nav>

      <section className="hero">
        <img
          src={heroBannerImg}
          alt="KK Pickle Hero Banner"
          className="hero-banner-img"
          decoding="async"
          fetchPriority="high"
        />
        
        {/* Left Side Hero Typography - Authentic Pickle */}
        <div className="hero-text-content">
          <h1 className="hero-heading">
            <span>AUTHENTIC</span>
            <span>PICKLE</span>
          </h1>
          <div className="hero-heading-divider"></div>
          <p className="hero-tagline">TRADITION IN EVERY BITE</p>
        </div>

        {/* Layered floating composition with individual item variations */}
        <div className="hero-composition">
          <img src={spicesImg} alt="Chilies and spices" className="hero-layer hero-layer-spices" />
          <img src={garlicImg} alt="Garlic cloves" className="hero-layer hero-layer-garlic" />
          <img src={leavesImg} alt="Curry leaves" className="hero-layer hero-layer-leaves" />
          <img src={bottleJarImg} alt="KK Pickle Jar" className="hero-layer hero-layer-jar" />
        </div>

        <div className="scroll-indicator">SCROLL TO EXPLORE &darr;</div>
      </section>

      {/* The Wrapper that contains all sections and the pinned jars */}
      <section className="scroll-wrapper" ref={wrapperRef}>

        {/* Pinned Jars */}
        <div className="jars-container" ref={jarsContainerRef}>
          {products.map((p, i) => (
            <div
              key={p.id}
              className="jar-wrapper"
              ref={el => jarsRef.current[i] = el}
              style={{ zIndex: products.length - i }}
            >
              <img src={p.img} alt={p.name} />
            </div>
          ))}
        </div>

        {/* Scrolling Sections */}
        <div className="sections-container">
          {products.map((p) => (
            <div className="product-section" key={p.id}>
              <div className="product-bg-text">{p.name}</div>
              <p className="product-desc">{p.desc}</p>
            </div>
          ))}
        </div>

      </section>

      <section className="lifestyle-section" ref={lifestyleRef}>
        <div className="lifestyle-content">
          <div className="lifestyle-text-container">
            <h2 className="lifestyle-title">
              AUTHENTIC<br />
              PICKLE
            </h2>
            <p className="lifestyle-subtitle">TRADITION IN EVERY BITE</p>
          </div>
          <div className="lifestyle-image-container">
            <img
              ref={lifestyleImgRef}
              src={pickleImg}
              alt="KK Pickle Jar"
              className="lifestyle-jar"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </section>

      <section className="explore-section" ref={gridRef}>
        <div className="explore-header">
          <h2 className="explore-title">
            <span className="explore-title-inner">EXPLORE OUR PICKLES</span>
          </h2>
          <p className="explore-subtitle">Bold flavors inspired by tradition.</p>
        </div>

        <div className="product-grid">
          {products.map((p, i) => (
            <div
              key={p.id}
              className="product-card"
              ref={el => cardsRef.current[i] = el}
            >
              <div className="card-img-wrapper">
                <img src={p.img} alt={p.name} loading="lazy" decoding="async" />
              </div>
              <h3 className="card-title">{p.name}</h3>
              <div className="card-link">VIEW PRODUCT &rarr;</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="footer">
        <div className="footer-logo">KK PICKLE</div>
        <div className="footer-links">
          <span>Shop</span>
          <span>Story</span>
          <span>Contact</span>
          <span>Instagram</span>
        </div>
        <p className="footer-tagline">TRADITION IN EVERY BITE.</p>
      </footer>
    </>
  )
}
